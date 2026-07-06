"use client";

import { useState, type FormEvent } from "react";
import { AuthCard, Button, Input, Pill } from "@/components/ui";

export default function ResetPasswordPage() {
  const [form, setForm] = useState({ password: "", confirmPassword: "" });
  const [message, setMessage] = useState("");

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!form.password || form.password !== form.confirmPassword) {
      setMessage("Passwords must match.");
      return;
    }

    setMessage("Mock password reset completed.");
  }

  return (
    <AuthCard title="Reset password" subtitle="Update the mock account password using the form below.">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-2">
          <label className="text-sm font-medium text-slate-700">New password</label>
          <Input
            value={form.password}
            onChange={(value) => setForm((current) => ({ ...current, password: value }))}
            type="password"
          />
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium text-slate-700">Confirm password</label>
          <Input
            value={form.confirmPassword}
            onChange={(value) => setForm((current) => ({ ...current, confirmPassword: value }))}
            type="password"
          />
        </div>
        <Button type="submit">Save password</Button>
        {message ? <Pill tone={message.includes("completed") ? "success" : "danger"}>{message}</Pill> : null}
      </form>
    </AuthCard>
  );
}
