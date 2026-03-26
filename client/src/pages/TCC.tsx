import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { useState, useRef, useEffect } from "react";
import { MapPin, Users, Home, Briefcase, ChevronRight, CheckCircle2, AlertCircle, Minus, Plus, RotateCcw } from "lucide-react";

// ─── Distance Tracker Widget ─────────────────────────────────────────────────

function DistanceTracker() {
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";

  const { data: tracker, refetch } = trpc.tcc.getDistance.useQuery();
  const increment = trpc.tcc.incrementDistance.useMutation({ onSuccess: () => refetch() });
  const setDistance = trpc.tcc.setDistance.useMutation({ onSuccess: () => refetch() });
  const reset = trpc.tcc.resetDistance.useMutation({ onSuccess: () => refetch() });

  const [incrementBy, setIncrementBy] = useState(1);
  const [setTo, setSetTo] = useState("");

  const miles = tracker?.milesTraveled ?? 0;
  const total = tracker?.totalMiles ?? 54;
  const pct = Math.min((miles / total) * 100, 100);

  // Waypoints along the Selma–Montgomery route
  const waypoints = [
    { mile: 0, name: "Selma", sub: "Edmund Pettus Bridge" },
    { mile: 11, name: "White Hall", sub: "Lowndes County" },
    { mile: 25, name: "Hayneville", sub: "County Seat" },
    { mile: 40, name: "Mosses", sub: "Lowndes County" },
    { mile: 54, name: "Montgomery", sub: "State Capitol" },
  ];

  // Animate the progress bar on mount
  const barRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (barRef.current) {
      barRef.current.style.transition = "width 1.4s cubic-bezier(0.25, 1, 0.5, 1)";
      barRef.current.style.width = `${pct}%`;
    }
  }, [pct]);

  return (
    <div className="bg-[#0D2018] border border-[#C9A84C]/30 rounded-2xl overflow-hidden">
      {/* Header */}
      <div className="px-8 pt-8 pb-6 border-b border-[#C9A84C]/20">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-8 h-px bg-[#C9A84C]" />
          <span className="font-['Montserrat'] text-[#C9A84C] text-xs tracking-[0.2em] uppercase">
            Community Journey
          </span>
        </div>
        <h3 className="font-['Cormorant_Garamond'] text-3xl font-bold italic text-white leading-tight">
          Selma to Montgomery
        </h3>
        <p className="text-[#A0B4A8] text-sm mt-1 font-['Lato']">
          54 miles — a testament to how far a people can travel on faith and solidarity
        </p>
      </div>

      {/* Progress Section */}
      <div className="px-8 py-8">
        {/* Miles counter */}
        <div className="flex items-end justify-between mb-6">
          <div>
            <span className="font-['Cormorant_Garamond'] text-6xl font-bold text-[#C9A84C] leading-none">
              {miles}
            </span>
            <span className="font-['Lato'] text-[#A0B4A8] text-lg ml-2">/ {total} miles</span>
          </div>
          <div className="text-right">
            <div className="font-['Montserrat'] text-2xl font-bold text-white">{Math.round(pct)}%</div>
            <div className="font-['Lato'] text-[#A0B4A8] text-xs">of journey complete</div>
          </div>
        </div>

        {/* Progress bar track */}
        <div className="relative mb-3">
          <div className="w-full h-4 bg-[#1B3A2D] rounded-full overflow-hidden border border-[#C9A84C]/20">
            <div
              ref={barRef}
              className="h-full rounded-full bg-gradient-to-r from-[#C9A84C] via-[#E8C97A] to-[#C9A84C] shadow-[0_0_12px_rgba(201,168,76,0.5)]"
              style={{ width: "0%" }}
            />
          </div>
          {/* Waypoint dots */}
          {waypoints.map((wp) => {
            const pos = (wp.mile / total) * 100;
            const passed = miles >= wp.mile;
            return (
              <div
                key={wp.mile}
                className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2"
                style={{ left: `${pos}%` }}
              >
                <div
                  className={`w-4 h-4 rounded-full border-2 transition-all duration-700 ${
                    passed
                      ? "bg-[#C9A84C] border-[#C9A84C] shadow-[0_0_8px_rgba(201,168,76,0.8)]"
                      : "bg-[#0D2018] border-[#C9A84C]/40"
                  }`}
                />
              </div>
            );
          })}
        </div>

        {/* Waypoint labels */}
        <div className="relative h-12">
          {waypoints.map((wp) => {
            const pos = (wp.mile / total) * 100;
            const passed = miles >= wp.mile;
            return (
              <div
                key={wp.mile}
                className="absolute -translate-x-1/2 text-center"
                style={{ left: `${pos}%` }}
              >
                <div
                  className={`font-['Montserrat'] text-[10px] font-semibold uppercase tracking-wide transition-colors duration-500 ${
                    passed ? "text-[#C9A84C]" : "text-[#A0B4A8]/50"
                  }`}
                >
                  {wp.name}
                </div>
                <div className={`font-['Lato'] text-[9px] transition-colors duration-500 ${passed ? "text-[#A0B4A8]" : "text-[#A0B4A8]/30"}`}>
                  {wp.sub}
                </div>
              </div>
            );
          })}
        </div>

        {/* Current status message */}
        <div className="mt-4 p-4 bg-[#1B3A2D]/60 rounded-xl border border-[#C9A84C]/10">
          <p className="font-['Lato'] text-[#A0B4A8] text-sm italic text-center">
            {miles === 0 && "The journey begins at the Edmund Pettus Bridge in Selma, Alabama."}
            {miles > 0 && miles < 11 && `${miles} miles walked — the community moves forward from Selma.`}
            {miles >= 11 && miles < 25 && `${miles} miles walked — passing through White Hall and Lowndes County.`}
            {miles >= 25 && miles < 40 && `${miles} miles walked — the community reaches the halfway mark through Hayneville.`}
            {miles >= 40 && miles < 54 && `${miles} miles walked — the Capitol comes into view. Almost there.`}
            {miles >= 54 && "54 miles complete — the community has arrived at the Montgomery State Capitol. We made it."}
          </p>
        </div>

        {/* Admin controls */}
        {isAdmin && (
          <div className="mt-6 pt-6 border-t border-[#C9A84C]/20">
            <div className="font-['Montserrat'] text-[#C9A84C] text-xs tracking-[0.15em] uppercase mb-4">
              Admin Controls
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {/* Increment */}
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setIncrementBy(Math.max(1, incrementBy - 1))}
                  className="w-8 h-8 rounded-lg bg-[#1B3A2D] border border-[#C9A84C]/30 text-[#C9A84C] flex items-center justify-center hover:bg-[#C9A84C]/10 transition-colors"
                >
                  <Minus className="w-3 h-3" />
                </button>
                <span className="font-['Lato'] text-white text-sm w-6 text-center">{incrementBy}</span>
                <button
                  onClick={() => setIncrementBy(Math.min(54, incrementBy + 1))}
                  className="w-8 h-8 rounded-lg bg-[#1B3A2D] border border-[#C9A84C]/30 text-[#C9A84C] flex items-center justify-center hover:bg-[#C9A84C]/10 transition-colors"
                >
                  <Plus className="w-3 h-3" />
                </button>
                <Button
                  size="sm"
                  onClick={() => increment.mutate({ miles: incrementBy })}
                  disabled={increment.isPending || miles >= total}
                  className="flex-1 bg-[#C9A84C] hover:bg-[#B8973B] text-[#0D2018] font-['Montserrat'] text-xs font-semibold"
                >
                  + {incrementBy} mi
                </Button>
              </div>

              {/* Set to */}
              <div className="flex items-center gap-2">
                <Input
                  type="number"
                  min={0}
                  max={54}
                  value={setTo}
                  onChange={(e) => setSetTo(e.target.value)}
                  placeholder="Set miles"
                  className="h-8 bg-[#1B3A2D] border-[#C9A84C]/30 text-white text-sm placeholder:text-[#A0B4A8]/50"
                />
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    const v = parseInt(setTo);
                    if (!isNaN(v) && v >= 0 && v <= 54) {
                      setDistance.mutate({ miles: v });
                      setSetTo("");
                    }
                  }}
                  disabled={setDistance.isPending}
                  className="border-[#C9A84C]/40 text-[#C9A84C] hover:bg-[#C9A84C]/10 text-xs"
                >
                  Set
                </Button>
              </div>

              {/* Reset */}
              <Button
                size="sm"
                variant="outline"
                onClick={() => reset.mutate()}
                disabled={reset.isPending}
                className="border-red-500/40 text-red-400 hover:bg-red-500/10 text-xs"
              >
                <RotateCcw className="w-3 h-3 mr-1" />
                Reset
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Application Form ─────────────────────────────────────────────────────────

function ApplicationForm() {
  const [submitted, setSubmitted] = useState(false);
  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    streetAddress: "",
    city: "",
    state: "",
    zipCode: "",
    householdSize: "",
    monthlyIncome: "",
    currentHousingSituation: "" as "" | "renting" | "unhoused" | "transitional" | "staying_with_family" | "other",
    employmentStatus: "" as "" | "employed" | "self_employed" | "unemployed" | "student" | "retired" | "other",
    communityTies: "",
    needStatement: "",
  });

  const submit = trpc.tcc.submitApplication.useMutation({
    onSuccess: () => {
      setSubmitted(true);
      toast.success("Application submitted! We will be in touch soon.");
    },
    onError: (err) => {
      toast.error(err.message || "Submission failed. Please try again.");
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.firstName || !form.lastName || !form.email) {
      toast.error("Please fill in all required fields.");
      return;
    }
    submit.mutate({
      ...form,
      householdSize: form.householdSize ? parseInt(form.householdSize) : undefined,
      currentHousingSituation: form.currentHousingSituation || undefined,
      employmentStatus: form.employmentStatus || undefined,
    });
  };

  if (submitted) {
    return (
      <div className="text-center py-16 px-8">
        <CheckCircle2 className="w-16 h-16 text-[#C9A84C] mx-auto mb-6" />
        <h3 className="font-['Cormorant_Garamond'] text-3xl font-bold italic text-white mb-4">
          Application Received
        </h3>
        <p className="font-['Lato'] text-[#A0B4A8] max-w-md mx-auto leading-relaxed">
          Thank you for taking this step. Our team will review your application and reach out within 5–7 business days. The journey continues together.
        </p>
        <Button
          className="mt-8 bg-[#C9A84C] hover:bg-[#B8973B] text-[#0D2018] font-['Montserrat'] text-sm font-semibold"
          onClick={() => setSubmitted(false)}
        >
          Submit Another Application
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      {/* Personal Information */}
      <div>
        <h4 className="font-['Montserrat'] text-[#C9A84C] text-xs tracking-[0.2em] uppercase mb-4">
          Personal Information
        </h4>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label className="text-[#A0B4A8] text-sm font-['Lato']">First Name <span className="text-[#C9A84C]">*</span></Label>
            <Input
              value={form.firstName}
              onChange={(e) => setForm({ ...form, firstName: e.target.value })}
              placeholder="First name"
              required
              className="bg-[#0D2018] border-[#C9A84C]/30 text-white placeholder:text-[#A0B4A8]/40 focus:border-[#C9A84C]"
            />
          </div>
          <div className="space-y-2">
            <Label className="text-[#A0B4A8] text-sm font-['Lato']">Last Name <span className="text-[#C9A84C]">*</span></Label>
            <Input
              value={form.lastName}
              onChange={(e) => setForm({ ...form, lastName: e.target.value })}
              placeholder="Last name"
              required
              className="bg-[#0D2018] border-[#C9A84C]/30 text-white placeholder:text-[#A0B4A8]/40 focus:border-[#C9A84C]"
            />
          </div>
          <div className="space-y-2">
            <Label className="text-[#A0B4A8] text-sm font-['Lato']">Email Address <span className="text-[#C9A84C]">*</span></Label>
            <Input
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="you@example.com"
              required
              className="bg-[#0D2018] border-[#C9A84C]/30 text-white placeholder:text-[#A0B4A8]/40 focus:border-[#C9A84C]"
            />
          </div>
          <div className="space-y-2">
            <Label className="text-[#A0B4A8] text-sm font-['Lato']">Phone Number</Label>
            <Input
              type="tel"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              placeholder="(555) 000-0000"
              className="bg-[#0D2018] border-[#C9A84C]/30 text-white placeholder:text-[#A0B4A8]/40 focus:border-[#C9A84C]"
            />
          </div>
        </div>
      </div>

      {/* Address */}
      <div>
        <h4 className="font-['Montserrat'] text-[#C9A84C] text-xs tracking-[0.2em] uppercase mb-4">
          Current Address
        </h4>
        <div className="grid grid-cols-1 gap-4">
          <div className="space-y-2">
            <Label className="text-[#A0B4A8] text-sm font-['Lato']">Street Address</Label>
            <Input
              value={form.streetAddress}
              onChange={(e) => setForm({ ...form, streetAddress: e.target.value })}
              placeholder="123 Main Street"
              className="bg-[#0D2018] border-[#C9A84C]/30 text-white placeholder:text-[#A0B4A8]/40 focus:border-[#C9A84C]"
            />
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            <div className="space-y-2 col-span-1 sm:col-span-1">
              <Label className="text-[#A0B4A8] text-sm font-['Lato']">City</Label>
              <Input
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
                placeholder="City"
                className="bg-[#0D2018] border-[#C9A84C]/30 text-white placeholder:text-[#A0B4A8]/40 focus:border-[#C9A84C]"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-[#A0B4A8] text-sm font-['Lato']">State</Label>
              <Input
                value={form.state}
                onChange={(e) => setForm({ ...form, state: e.target.value })}
                placeholder="AL"
                className="bg-[#0D2018] border-[#C9A84C]/30 text-white placeholder:text-[#A0B4A8]/40 focus:border-[#C9A84C]"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-[#A0B4A8] text-sm font-['Lato']">ZIP Code</Label>
              <Input
                value={form.zipCode}
                onChange={(e) => setForm({ ...form, zipCode: e.target.value })}
                placeholder="36701"
                className="bg-[#0D2018] border-[#C9A84C]/30 text-white placeholder:text-[#A0B4A8]/40 focus:border-[#C9A84C]"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Eligibility */}
      <div>
        <h4 className="font-['Montserrat'] text-[#C9A84C] text-xs tracking-[0.2em] uppercase mb-4">
          Eligibility Information
        </h4>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label className="text-[#A0B4A8] text-sm font-['Lato']">Household Size</Label>
            <Input
              type="number"
              min={1}
              max={20}
              value={form.householdSize}
              onChange={(e) => setForm({ ...form, householdSize: e.target.value })}
              placeholder="Number of people"
              className="bg-[#0D2018] border-[#C9A84C]/30 text-white placeholder:text-[#A0B4A8]/40 focus:border-[#C9A84C]"
            />
          </div>
          <div className="space-y-2">
            <Label className="text-[#A0B4A8] text-sm font-['Lato']">Monthly Household Income</Label>
            <Input
              value={form.monthlyIncome}
              onChange={(e) => setForm({ ...form, monthlyIncome: e.target.value })}
              placeholder="e.g. $1,200 / month"
              className="bg-[#0D2018] border-[#C9A84C]/30 text-white placeholder:text-[#A0B4A8]/40 focus:border-[#C9A84C]"
            />
          </div>
          <div className="space-y-2">
            <Label className="text-[#A0B4A8] text-sm font-['Lato']">Current Housing Situation</Label>
            <Select
              value={form.currentHousingSituation}
              onValueChange={(v) => setForm({ ...form, currentHousingSituation: v as typeof form.currentHousingSituation })}
            >
              <SelectTrigger className="bg-[#0D2018] border-[#C9A84C]/30 text-white focus:border-[#C9A84C]">
                <SelectValue placeholder="Select situation" />
              </SelectTrigger>
              <SelectContent className="bg-[#1B3A2D] border-[#C9A84C]/30">
                <SelectItem value="renting" className="text-white hover:bg-[#C9A84C]/10">Currently Renting</SelectItem>
                <SelectItem value="unhoused" className="text-white hover:bg-[#C9A84C]/10">Unhoused</SelectItem>
                <SelectItem value="transitional" className="text-white hover:bg-[#C9A84C]/10">Transitional Housing</SelectItem>
                <SelectItem value="staying_with_family" className="text-white hover:bg-[#C9A84C]/10">Staying with Family/Friends</SelectItem>
                <SelectItem value="other" className="text-white hover:bg-[#C9A84C]/10">Other</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label className="text-[#A0B4A8] text-sm font-['Lato']">Employment Status</Label>
            <Select
              value={form.employmentStatus}
              onValueChange={(v) => setForm({ ...form, employmentStatus: v as typeof form.employmentStatus })}
            >
              <SelectTrigger className="bg-[#0D2018] border-[#C9A84C]/30 text-white focus:border-[#C9A84C]">
                <SelectValue placeholder="Select status" />
              </SelectTrigger>
              <SelectContent className="bg-[#1B3A2D] border-[#C9A84C]/30">
                <SelectItem value="employed" className="text-white hover:bg-[#C9A84C]/10">Employed</SelectItem>
                <SelectItem value="self_employed" className="text-white hover:bg-[#C9A84C]/10">Self-Employed</SelectItem>
                <SelectItem value="unemployed" className="text-white hover:bg-[#C9A84C]/10">Unemployed</SelectItem>
                <SelectItem value="student" className="text-white hover:bg-[#C9A84C]/10">Student</SelectItem>
                <SelectItem value="retired" className="text-white hover:bg-[#C9A84C]/10">Retired</SelectItem>
                <SelectItem value="other" className="text-white hover:bg-[#C9A84C]/10">Other</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      {/* Narrative */}
      <div>
        <h4 className="font-['Montserrat'] text-[#C9A84C] text-xs tracking-[0.2em] uppercase mb-4">
          Your Story
        </h4>
        <div className="space-y-4">
          <div className="space-y-2">
            <Label className="text-[#A0B4A8] text-sm font-['Lato']">Community Ties</Label>
            <Textarea
              value={form.communityTies}
              onChange={(e) => setForm({ ...form, communityTies: e.target.value })}
              placeholder="Describe your connection to your community — how long you've been there, relationships, involvement..."
              rows={4}
              className="bg-[#0D2018] border-[#C9A84C]/30 text-white placeholder:text-[#A0B4A8]/40 focus:border-[#C9A84C] resize-none"
            />
          </div>
          <div className="space-y-2">
            <Label className="text-[#A0B4A8] text-sm font-['Lato']">Statement of Need</Label>
            <Textarea
              value={form.needStatement}
              onChange={(e) => setForm({ ...form, needStatement: e.target.value })}
              placeholder="Describe your current housing situation and how the TCC Rental Pipeline could support your transition..."
              rows={5}
              className="bg-[#0D2018] border-[#C9A84C]/30 text-white placeholder:text-[#A0B4A8]/40 focus:border-[#C9A84C] resize-none"
            />
          </div>
        </div>
      </div>

      <Button
        type="submit"
        disabled={submit.isPending}
        className="w-full bg-[#C9A84C] hover:bg-[#B8973B] text-[#0D2018] font-['Montserrat'] font-semibold tracking-wide py-6 text-sm"
      >
        {submit.isPending ? "Submitting Application..." : "Submit Application"}
      </Button>

      <p className="font-['Lato'] text-[#A0B4A8]/60 text-xs text-center">
        Your information is kept confidential and used solely for TCC program evaluation.
      </p>
    </form>
  );
}

// ─── Main TCC Page ────────────────────────────────────────────────────────────

export default function TCC() {
  const sectionRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
          }
        });
      },
      { threshold: 0.1 }
    );
    const elements = sectionRef.current?.querySelectorAll(".fade-up") ?? [];
    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  const eligibilityCriteria = [
    {
      icon: <Home className="w-5 h-5" />,
      title: "Housing Instability",
      desc: "Currently experiencing housing insecurity, transitional living, or at risk of displacement.",
    },
    {
      icon: <Users className="w-5 h-5" />,
      title: "Community Residency",
      desc: "Residing in or connected to a TCC-served community with verifiable local ties.",
    },
    {
      icon: <Briefcase className="w-5 h-5" />,
      title: "Income Threshold",
      desc: "Household income at or below 80% of the Area Median Income (AMI) for your county.",
    },
    {
      icon: <MapPin className="w-5 h-5" />,
      title: "Willingness to Transition",
      desc: "Committed to participating in the rental pipeline process and community compliance training.",
    },
    {
      icon: <CheckCircle2 className="w-5 h-5" />,
      title: "Good-Faith Effort",
      desc: "Demonstrating a sincere effort toward self-sufficiency and community contribution.",
    },
    {
      icon: <AlertCircle className="w-5 h-5" />,
      title: "No Prior Eviction (within 3 yrs)",
      desc: "No eviction record within the past 36 months, or documented extenuating circumstances.",
    },
  ];

  const pipelineSteps = [
    {
      step: "01",
      title: "Application & Review",
      desc: "Submit your community application. Our team reviews eligibility, community ties, and need within 5–7 business days.",
    },
    {
      step: "02",
      title: "Compliance Orientation",
      desc: "Attend a TCC Compliance Orientation session — a knowledge-sharing workshop on tenant rights, responsibilities, and community standards.",
    },
    {
      step: "03",
      title: "Pipeline Matching",
      desc: "Matched to available rental units within the TCC network based on household size, location, and income.",
    },
    {
      step: "04",
      title: "Transitional Placement",
      desc: "Move into your TCC-managed unit with a structured 12-month transitional lease and wraparound support services.",
    },
    {
      step: "05",
      title: "Stewardship & Growth",
      desc: "Participate in community stewardship activities. Eligible residents can transition to standard lease terms after 12 months.",
    },
  ];

  return (
    <div className="bg-[#F5F2ED] min-h-screen">
      {/* Hero Banner */}
      <section
        className="relative py-32 overflow-hidden"
        style={{
          backgroundImage: `url('https://d2xsxph8kpxj0f.cloudfront.net/310519663474704981/VfTgQF4EB6DsavPZKxzRrr/tcc-hero-bg-89cdANSFHYs9EvfgE9VpCf.webp')`,
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        <div className="absolute inset-0 bg-[#1B3A2D]/85" />
        <div className="container relative z-10">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-8 h-px bg-[#C9A84C]" />
            <span className="font-['Montserrat'] text-[#C9A84C] text-xs tracking-[0.2em] uppercase">
              Moped Holding Platform
            </span>
          </div>
          <h1 className="font-['Cormorant_Garamond'] text-5xl md:text-7xl font-bold italic text-white leading-tight max-w-3xl">
            Transitional<br />
            <span className="text-[#C9A84C]">Community</span><br />
            Connection
          </h1>
          <p className="font-['Lato'] text-[#A0B4A8] text-lg mt-6 max-w-2xl leading-relaxed">
            A ministered service-line designed as a Rental Pipeline — growing knowledge of compliance, sharing wisdom inside harmony, and serving as fair stewards among those in need of transitional housing support.
          </p>
          <div className="flex flex-wrap gap-4 mt-10">
            <a
              href="#apply"
              className="inline-flex items-center gap-2 bg-[#C9A84C] hover:bg-[#B8973B] text-[#0D2018] font-['Montserrat'] font-semibold text-sm px-8 py-4 transition-colors"
            >
              Apply for TCC Housing
              <ChevronRight className="w-4 h-4" />
            </a>
            <a
              href="#how-it-works"
              className="inline-flex items-center gap-2 border border-[#C9A84C]/60 text-[#C9A84C] hover:bg-[#C9A84C]/10 font-['Montserrat'] font-semibold text-sm px-8 py-4 transition-colors"
            >
              How It Works
            </a>
          </div>
        </div>
      </section>

      {/* Mission Statement */}
      <section className="py-20 bg-[#F5F2ED]" ref={sectionRef}>
        <div className="container">
          <div className="max-w-4xl mx-auto text-center fade-up">
            <div className="flex items-center justify-center gap-3 mb-6">
              <div className="w-12 h-px bg-[#C9A84C]" />
              <span className="font-['Montserrat'] text-[#1B3A2D] text-xs tracking-[0.2em] uppercase">
                Our Mission
              </span>
              <div className="w-12 h-px bg-[#C9A84C]" />
            </div>
            <blockquote className="font-['Cormorant_Garamond'] text-3xl md:text-4xl font-bold italic text-[#1B3A2D] leading-relaxed">
              "As fair be stewards: bearing as though tiding shares gladding amongst these that poor is — creating wisdom shared inside harmony."
            </blockquote>
            <p className="font-['Lato'] text-[#4A6B5A] mt-8 text-lg leading-relaxed">
              The TCC Rental Pipeline is Moped's commitment to transformative stewardship. We do not merely provide housing — we minister a pathway: from instability to compliance, from compliance to wisdom, from wisdom to community harmony. Every placement is a step in a longer journey, measured not in months but in miles.
            </p>
          </div>
        </div>
      </section>

      {/* Distance Tracker */}
      <section className="py-16 bg-[#1B3A2D]">
        <div className="container">
          <div className="max-w-3xl mx-auto">
            <DistanceTracker />
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="py-24 bg-[#F5F2ED]">
        <div className="container">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-8 h-px bg-[#C9A84C]" />
            <span className="font-['Montserrat'] text-[#1B3A2D] text-xs tracking-[0.2em] uppercase">
              The Pipeline
            </span>
          </div>
          <h2 className="font-['Cormorant_Garamond'] text-4xl md:text-5xl font-bold italic text-[#1B3A2D] mb-4">
            How the Rental Pipeline Works
          </h2>
          <p className="font-['Lato'] text-[#4A6B5A] text-lg max-w-2xl mb-16 leading-relaxed">
            A structured five-stage process designed to move individuals and families from housing instability to stable, community-anchored tenancy.
          </p>

          <div className="space-y-6">
            {pipelineSteps.map((step, i) => (
              <div
                key={step.step}
                className="flex gap-6 items-start p-6 bg-white border border-[#1B3A2D]/10 rounded-xl hover:border-[#C9A84C]/40 transition-colors group"
              >
                <div className="flex-shrink-0 w-14 h-14 rounded-full bg-[#1B3A2D] flex items-center justify-center group-hover:bg-[#C9A84C] transition-colors">
                  <span className="font-['Montserrat'] text-[#C9A84C] group-hover:text-[#0D2018] text-sm font-bold transition-colors">
                    {step.step}
                  </span>
                </div>
                <div className="flex-1">
                  <h3 className="font-['Cormorant_Garamond'] text-xl font-bold text-[#1B3A2D] mb-2">
                    {step.title}
                  </h3>
                  <p className="font-['Lato'] text-[#4A6B5A] leading-relaxed">{step.desc}</p>
                </div>
                {i < pipelineSteps.length - 1 && (
                  <div className="hidden md:flex flex-shrink-0 items-center">
                    <ChevronRight className="w-5 h-5 text-[#C9A84C]/40" />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Eligibility Criteria */}
      <section className="py-24 bg-[#1B3A2D]">
        <div className="container">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-8 h-px bg-[#C9A84C]" />
            <span className="font-['Montserrat'] text-[#C9A84C] text-xs tracking-[0.2em] uppercase">
              Who Qualifies
            </span>
          </div>
          <h2 className="font-['Cormorant_Garamond'] text-4xl md:text-5xl font-bold italic text-white mb-4">
            Eligibility Criteria
          </h2>
          <p className="font-['Lato'] text-[#A0B4A8] text-lg max-w-2xl mb-16 leading-relaxed">
            The TCC program is designed for individuals and families who are ready to take the next step. Meeting these criteria is the beginning of the journey.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {eligibilityCriteria.map((item) => (
              <div
                key={item.title}
                className="p-6 bg-[#0D2018]/60 border border-[#C9A84C]/20 rounded-xl hover:border-[#C9A84C]/50 transition-colors group"
              >
                <div className="w-10 h-10 rounded-lg bg-[#C9A84C]/10 border border-[#C9A84C]/30 flex items-center justify-center text-[#C9A84C] mb-4 group-hover:bg-[#C9A84C]/20 transition-colors">
                  {item.icon}
                </div>
                <h3 className="font-['Cormorant_Garamond'] text-xl font-bold text-white mb-2">
                  {item.title}
                </h3>
                <p className="font-['Lato'] text-[#A0B4A8] text-sm leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>

          <div className="mt-12 p-6 bg-[#C9A84C]/10 border border-[#C9A84C]/30 rounded-xl">
            <p className="font-['Lato'] text-[#A0B4A8] text-sm leading-relaxed">
              <span className="text-[#C9A84C] font-semibold">Note:</span> Meeting all criteria does not guarantee placement. TCC operates on a first-reviewed, need-prioritized basis. Applicants who do not meet all criteria are still encouraged to apply — our team evaluates each case with compassion and context.
            </p>
          </div>
        </div>
      </section>

      {/* Application Form */}
      <section id="apply" className="py-24 bg-[#F5F2ED]">
        <div className="container">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-start">
            {/* Left: Context */}
            <div className="lg:sticky lg:top-8">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-8 h-px bg-[#C9A84C]" />
                <span className="font-['Montserrat'] text-[#1B3A2D] text-xs tracking-[0.2em] uppercase">
                  Take the First Step
                </span>
              </div>
              <h2 className="font-['Cormorant_Garamond'] text-4xl md:text-5xl font-bold italic text-[#1B3A2D] mb-6 leading-tight">
                Apply for TCC<br />
                <span className="text-[#C9A84C]">Rental Pipeline</span><br />
                Services
              </h2>
              <p className="font-['Lato'] text-[#4A6B5A] text-lg leading-relaxed mb-8">
                Every great journey begins with a single step. The Selma-to-Montgomery march was 54 miles — walked on faith, solidarity, and the belief that the destination was worth the distance. Your application is your first mile.
              </p>
              <div className="space-y-4">
                {[
                  "Applications reviewed within 5–7 business days",
                  "Compliance orientation provided at no cost",
                  "Wraparound support services included",
                  "Pathway to standard lease after 12 months",
                ].map((item) => (
                  <div key={item} className="flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-[#C9A84C] flex-shrink-0 mt-0.5" />
                    <span className="font-['Lato'] text-[#4A6B5A] text-sm">{item}</span>
                  </div>
                ))}
              </div>

              {/* Decorative image */}
              <div className="mt-10 relative overflow-hidden rounded-xl h-48">
                <img
                  src="https://d2xsxph8kpxj0f.cloudfront.net/310519663474704981/VfTgQF4EB6DsavPZKxzRrr/tcc-about-bg-BKQP6MqvQfLJqJBaGJMfwm.webp"
                  alt="Community walking together"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#1B3A2D]/60 to-transparent" />
                <div className="absolute bottom-4 left-4 right-4">
                  <p className="font-['Cormorant_Garamond'] text-white text-lg italic">
                    "The journey of a thousand miles begins beneath one's feet."
                  </p>
                </div>
              </div>
            </div>

            {/* Right: Form */}
            <div className="bg-[#1B3A2D] rounded-2xl p-8 border border-[#C9A84C]/20">
              <ApplicationForm />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
