"use client";

import { useState } from "react";
import { CheckCircle2, Send } from "lucide-react";

export function ContactForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [message, setMessage] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  if (submitted) {
    return (
      <div className="text-center py-10 space-y-3 animate-modal-in">
        <CheckCircle2 className="h-10 w-10 text-emerald-600 mx-auto" aria-hidden="true" />
        <h2 className="text-xl font-bold text-slate-900">Inquiry Prepared</h2>
        <p className="text-sm text-slate-600 max-w-md mx-auto">
          Thank you, {name || "friend"}! For urgent private-repo onboarding or AWS deployment support, you can also email us directly at{" "}
          <a href="mailto:support@repostory.ai" className="text-indigo-600 font-medium underline">
            support@repostory.ai
          </a>
          .
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="contact-name" className="block text-xs font-medium text-slate-700 mb-1">
            Full Name
          </label>
          <input
            id="contact-name"
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm transition-colors focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
            placeholder="Alex Rivera"
          />
        </div>
        <div>
          <label htmlFor="contact-email" className="block text-xs font-medium text-slate-700 mb-1">
            Work Email
          </label>
          <input
            id="contact-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm transition-colors focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
            placeholder="alex@company.com"
          />
        </div>
      </div>

      <div>
        <label htmlFor="contact-company" className="block text-xs font-medium text-slate-700 mb-1">
          Company / Organization
        </label>
        <input
          id="contact-company"
          type="text"
          value={company}
          onChange={(e) => setCompany(e.target.value)}
          className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm transition-colors focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
          placeholder="Acme Corp"
        />
      </div>

      <div>
        <label htmlFor="contact-message" className="block text-xs font-medium text-slate-700 mb-1">
          How can we help?
        </label>
        <textarea
          id="contact-message"
          required
          rows={4}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm transition-colors focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
          placeholder="Tell us about your team size, repositories, or deployment questions..."
        />
      </div>

      <button
        type="submit"
        className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-medium px-5 py-2.5 rounded-lg text-sm tap-smooth shadow-sm"
      >
        <Send className="h-4 w-4" aria-hidden="true" />
        Send Message
      </button>
    </form>
  );
}
