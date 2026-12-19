from app.services.intelligence.ast_parser import ASTCodeParser


def test_parse_python_symbols_and_imports():
    code = '''
import os
from datetime import datetime

class PaymentService:
    def charge(self, amount: int) -> bool:
        return amount > 0

def helper_fn():
    return "ok"
'''
    parser = ASTCodeParser()
    symbols = parser.parse_file("app/billing.py", code)
    names = [s.symbol_name for s in symbols]
    assert "PaymentService" in names
    assert "helper_fn" in names
    assert any("import os" in imp for imp in symbols[0].imports)
    assert symbols[0].line_start >= 1
