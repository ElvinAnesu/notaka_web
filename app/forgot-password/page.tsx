"use client";

import { useState, type FormEvent } from "react";
import { AuthCard, Button, Input, Pill } from "@/components/ui";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setMessage(`Reset link queued for ${email || "the provided email"}.`);
  }

  return (
    <AuthCard title="Forgot password" subtitle="Request a mock reset link for the selected account.">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-2">
          <label className="text-sm font-medium text-slate-700">Email</label>
          <Input value={email} onChange={setEmail} placeholder="Email address" type="email" />
        </div>
        <Button type="submit">Submit</Button>
        {message ? <Pill tone="success">{message}</Pill> : null}
      </form>
    </AuthCard>
  );
}
