import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { trpc } from "./quoteApi";
import { CheckCircle2, Loader2, Phone } from "lucide-react";
import { FormEvent, useRef, useState } from "react";

type ProjectType = "residential-driveway" | "commercial-lot" | "private-road";

const initialForm = {
  name: "",
  phone: "",
  projectType: "residential-driveway" as ProjectType,
};

const fieldClass = "h-12 rounded-none border-[#CED1D3] bg-[#F7F7F4] px-3 text-[#202428] focus-visible:border-[#F6B900] focus-visible:ring-[#F6B900]/30";

export function QuoteForm() {
  const [form, setForm] = useState(initialForm);
  const [submitted, setSubmitted] = useState(false);
  const attempt = useRef<{ id: string; signature: string } | null>(null);
  const submitting = useRef(false);

  const submitQuote = trpc.quote.submit.useMutation({
    onSuccess: () => {
      setSubmitted(true);
      setForm(initialForm);
      attempt.current = null;
    },
    onSettled: () => { submitting.current = false; },
  });

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting.current) return;
    const input = { ...form, name: form.name.trim(), phone: form.phone.trim() };
    const signature = JSON.stringify(input);
    if (!attempt.current || attempt.current.signature !== signature) {
      attempt.current = { id: crypto.randomUUID(), signature };
    }
    submitting.current = true;
    setSubmitted(false);
    submitQuote.mutate({ ...input, submissionId: attempt.current.id });
  }

  if (submitted) {
    return (
      <div className="quote-card flex min-h-[430px] flex-col items-center justify-center p-8 text-center sm:p-10">
        <span className="mb-6 flex size-16 items-center justify-center bg-[#F6B900] text-[#171A1D]">
          <CheckCircle2 className="size-8" aria-hidden="true" />
        </span>
        <p className="section-kicker text-[#9D7300]">Request received</p>
        <h3 className="mt-3 font-display text-5xl font-extrabold uppercase leading-[0.88] text-[#1D2124]">Thank you. We’ll be in touch.</h3>
        <p className="mt-5 max-w-md text-sm leading-7 text-[#5E6467]">
          Grand Canyon State Paving has your request. For time-sensitive questions, call us directly at
          <a className="font-extrabold text-[#1D2124] underline decoration-[#F6B900] decoration-2 underline-offset-4" href="tel:+19286600330"> (928) 660-0330</a>.
        </p>
        <Button type="button" onClick={() => setSubmitted(false)} className="button-lift mt-8 h-12 rounded-none bg-[#1D2124] px-7 text-xs font-extrabold uppercase tracking-[0.08em] text-white hover:bg-[#343A3E]">
          Send another request
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="quote-card p-6 sm:p-8" aria-label="Request a chipseal paving estimate">
      <div className="mb-6 border-b border-[#D8DADC] pb-5">
        <p className="section-kicker text-[#9D7300]">Start your project</p>
        <h2 className="mt-2 font-display text-4xl font-extrabold uppercase leading-none text-[#1D2124] sm:text-5xl">Request a quote</h2>
        <p className="mt-3 text-sm leading-6 text-[#666C6F]">Tell us who to call and what type of surface you need.</p>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="quote-name" className="text-xs font-extrabold uppercase tracking-[0.06em] text-[#31373A]">Name</Label>
          <Input id="quote-name" name="name" autoComplete="name" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} placeholder="Your name" minLength={2} maxLength={120} required className={fieldClass} />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="quote-phone" className="text-xs font-extrabold uppercase tracking-[0.06em] text-[#31373A]">Phone</Label>
          <Input id="quote-phone" name="phone" type="tel" inputMode="tel" autoComplete="tel" value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} placeholder="(928) 555-0123" minLength={7} maxLength={32} required className={fieldClass} />
        </div>

        <div className="space-y-1.5 sm:col-span-2">
          <Label htmlFor="quote-project-type" className="text-xs font-extrabold uppercase tracking-[0.06em] text-[#31373A]">Project type</Label>
          <select id="quote-project-type" name="projectType" value={form.projectType} onChange={(event) => setForm({ ...form, projectType: event.target.value as ProjectType })} className="h-12 w-full rounded-none border border-[#CED1D3] bg-[#F7F7F4] px-3 text-sm text-[#202428] outline-none transition focus:border-[#F6B900] focus:ring-2 focus:ring-[#F6B900]/30">
            <option value="residential-driveway">Driveway</option>
            <option value="commercial-lot">Parking Lot</option>
            <option value="private-road">Road</option>
          </select>
        </div>
      </div>

      {!window.GCSP_LEAD_ENDPOINT && (
        <p role="status" className="mt-5 border-l-4 border-[#F6B900] bg-[#FFF8DF] p-3 text-sm leading-6 text-[#615018]">Online requests are not available on this exported page yet. Please call <a className="font-bold underline" href="tel:+19286600330">(928) 660-0330</a>.</p>
      )}

      {submitQuote.isError && (
        <div className="mt-5 border-l-4 border-[#C4492C] bg-[#FFF0EC] p-3 text-sm leading-6 text-[#8A2E1A]" role="alert">
          We couldn’t send your request just now. Please try again or call <a className="font-extrabold underline" href="tel:+19286600330">(928) 660-0330</a>.
        </div>
      )}

      <Button type="submit" disabled={!window.GCSP_LEAD_ENDPOINT || submitQuote.isPending} className="button-lift mt-6 h-13 w-full rounded-none bg-[#F6B900] px-7 text-sm font-extrabold uppercase tracking-[0.08em] text-[#171A1D] hover:bg-[#FFD02B]">
        {submitQuote.isPending ? <><Loader2 className="size-5 animate-spin" aria-hidden="true" /> Sending request…</> : "Send Quote Request"}
      </Button>

      <p className="mt-4 flex items-center justify-center gap-2 text-center text-xs font-semibold leading-5 text-[#777D80]">
        <Phone className="size-3.5" aria-hidden="true" /> Prefer to talk? <a href="tel:+19286600330" className="font-bold underline underline-offset-2">Call (928) 660-0330</a>.
      </p>
    </form>
  );
}
