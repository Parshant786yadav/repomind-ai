import hashlib
from dataclasses import dataclass, field
from pathlib import Path
from typing import Any

from tree_sitter import Language, Parser
import tree_sitter_go
import tree_sitter_javascript
import tree_sitter_python
import tree_sitter_typescript

from app.core.logging import get_logger

logger = get_logger(__name__)

EXTENSION_LANGUAGE_MAP: dict[str, str] = {
    ".py": "python",
    ".js": "javascript",
    ".jsx": "javascript",
    ".ts": "typescript",
    ".tsx": "tsx",
    ".go": "go",
}

IGNORED_DIRS = {
    ".git",
    "node_modules",
    ".next",
    "dist",
    "build",
    "__pycache__",
    ".venv",
    "venv",
    ".pytest_cache",
    "coverage",
    ".turbo",
}


@dataclass
class ParsedSymbol:
    file_path: str
    language: str
    symbol_name: str
    symbol_type: str
    line_start: int
    line_end: int
    code: str
    imports: list[str] = field(default_factory=list)
    content_hash: str = ""

    def __post_init__(self) -> None:
        if not self.content_hash:
            self.content_hash = hashlib.sha256(self.code.encode("utf-8")).hexdigest()


def _build_languages() -> dict[str, Language]:
    return {
        "python": Language(tree_sitter_python.language()),
        "javascript": Language(tree_sitter_javascript.language()),
        "typescript": Language(tree_sitter_typescript.language_typescript()),
        "tsx": Language(tree_sitter_typescript.language_tsx()),
        "go": Language(tree_sitter_go.language()),
    }


_LANGUAGES: dict[str, Language] | None = None


def get_languages() -> dict[str, Language]:
    global _LANGUAGES
    if _LANGUAGES is None:
        _LANGUAGES = _build_languages()
    return _LANGUAGES


class ASTCodeParser:
    """Tree-sitter based AST parser extracting symbols, line spans, and import dependencies."""

    SYMBOL_NODE_TYPES: dict[str, dict[str, str]] = {
        "python": {
            "function_definition": "function",
            "class_definition": "class",
        },
        "javascript": {
            "function_declaration": "function",
            "class_declaration": "class",
            "method_definition": "method",
        },
        "typescript": {
            "function_declaration": "function",
            "class_declaration": "class",
            "method_definition": "method",
            "interface_declaration": "interface",
            "type_alias_declaration": "type",
        },
        "tsx": {
            "function_declaration": "function",
            "class_declaration": "class",
            "method_definition": "method",
            "interface_declaration": "interface",
        },
        "go": {
            "function_declaration": "function",
            "method_declaration": "method",
            "type_declaration": "type",
        },
    }

    IMPORT_NODE_TYPES: dict[str, set[str]] = {
        "python": {"import_statement", "import_from_statement"},
        "javascript": {"import_statement"},
        "typescript": {"import_statement"},
        "tsx": {"import_statement"},
        "go": {"import_declaration"},
    }

    def detect_language(self, file_path: str) -> str | None:
        ext = Path(file_path).suffix.lower()
        return EXTENSION_LANGUAGE_MAP.get(ext)

    def parse_file(self, file_path: str, source_code: str) -> list[ParsedSymbol]:
        """Parse a source file into AST symbols with exact line ranges and imports."""
        language = self.detect_language(file_path)
        if not language:
            return self._fallback_chunk(file_path, "text", source_code)

        try:
            lang_obj = get_languages()[language]
            parser = Parser(lang_obj)
            source_bytes = source_code.encode("utf-8")
            tree = parser.parse(source_bytes)
        except Exception as exc:
            logger.warning("ast_parse_failed", file_path=file_path, error=str(exc))
            return self._fallback_chunk(file_path, language, source_code)

        imports = self._extract_imports(tree.root_node, source_bytes, language)
        symbols: list[ParsedSymbol] = []
        target_types = self.SYMBOL_NODE_TYPES.get(language, {})

        def visit(node: Any) -> None:
            if node.type in target_types:
                symbol_type = target_types[node.type]
                name = self._extract_symbol_name(node, source_bytes)
                code_text = source_bytes[node.start_byte : node.end_byte].decode("utf-8", errors="replace")
                symbols.append(
                    ParsedSymbol(
                        file_path=file_path,
                        language=language,
                        symbol_name=name,
                        symbol_type=symbol_type,
                        line_start=node.start_point[0] + 1,
                        line_end=node.end_point[0] + 1,
                        code=code_text[:6000],
                        imports=imports,
                    )
                )
                return  # Avoid duplicating nested methods inside classes unless desired
            for child in node.children:
                visit(child)

        visit(tree.root_node)

        if not symbols and source_code.strip():
            lines = source_code.splitlines()
            symbols.append(
                ParsedSymbol(
                    file_path=file_path,
                    language=language,
                    symbol_name=Path(file_path).name,
                    symbol_type="module",
                    line_start=1,
                    line_end=max(1, len(lines)),
                    code=source_code[:6000],
                    imports=imports,
                )
            )

        return symbols

    def _extract_imports(self, root_node: Any, source_bytes: bytes, language: str) -> list[str]:
        import_types = self.IMPORT_NODE_TYPES.get(language, set())
        imports: list[str] = []
        for child in root_node.children:
            if child.type in import_types:
                text = source_bytes[child.start_byte : child.end_byte].decode("utf-8", errors="replace").strip()
                if text:
                    imports.append(text[:200])
        return imports[:30]

    def _extract_symbol_name(self, node: Any, source_bytes: bytes) -> str:
        name_node = node.child_by_field_name("name")
        if name_node is not None:
            return source_bytes[name_node.start_byte : name_node.end_byte].decode("utf-8", errors="replace")
        for child in node.children:
            if child.type in ("identifier", "type_identifier", "property_identifier"):
                return source_bytes[child.start_byte : child.end_byte].decode("utf-8", errors="replace")
        return "anonymous"

    def _fallback_chunk(self, file_path: str, language: str, source_code: str, chunk_lines: int = 120) -> list[ParsedSymbol]:
        lines = source_code.splitlines()
        if not lines:
            return []
        chunks: list[ParsedSymbol] = []
        for idx in range(0, len(lines), chunk_lines):
            block = "\n".join(lines[idx : idx + chunk_lines])
            chunks.append(
                ParsedSymbol(
                    file_path=file_path,
                    language=language,
                    symbol_name=f"{Path(file_path).name}#L{idx + 1}",
                    symbol_type="block",
                    line_start=idx + 1,
                    line_end=min(len(lines), idx + chunk_lines),
                    code=block[:6000],
                    imports=[],
                )
            )
        return chunks
