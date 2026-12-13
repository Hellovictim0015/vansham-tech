"use client";

import React, { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  User as UserIcon,
  Phone,
  Lock,
  EyeOff,
  Eye,
  ArrowLeft,
  Users,
  Image as ImageIcon,
  ShieldCheck,
  Dna,
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { useLogin, useRegister, useSendOtp, useMe } from "@/hooks/api/useAuth";
import { useCreateOrder, useVerifyPayment } from "@/hooks/api/usePayment";
import { User } from "@/types/auth";
import Cookies from "js-cookie";
import Script from "next/script";
import { toast } from "sonner";
import { SacredBg } from "@/components/vansham/SacredBg";
import { FarmaanScroll } from "@/components/vansham/FarmaanScroll";
import { TreeArt } from "@/components/vansham/TreeArt";
import { LanguageSelect } from "@/components/vansham/LanguagePicker";
import { useT } from "@/providers/I18nProvider";
import { LandingPage } from "@/components/vansham/LandingPage";
import { usePlans, formatDuration } from "@/lib/plans";
import { PlanPoints } from "@/components/vansham/PlanPoints";

/* ───────────────────────── shared bits ───────────────────────── */

const screenVariants = {
  initial: { opacity: 0, y: 24 },
  animate: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.35, ease: [0.2, 0.7, 0.2, 1] as const },
  },
  exit: { opacity: 0, y: -16, transition: { duration: 0.18 } },
};

const Seal = ({ size = 44 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 46 46" aria-hidden="true">
    <circle cx="23" cy="23" r="21" fill="#7A1220" stroke="#E9C46A" strokeWidth="2" />
    <circle cx="23" cy="23" r="16.5" fill="none" stroke="#E9C46A" strokeWidth="1" strokeDasharray="2 2.5" />
    <path d="M23 33V21M23 25c-4-1-7-4-7-8M23 22c4-1 7-4 7-8M23 29c-3 0-5-2-6-4M23 28c3 0 5-2 6-4" stroke="#E9C46A" strokeWidth="1.8" fill="none" strokeLinecap="round" />
    <circle cx="16" cy="16" r="2" fill="#E9C46A" />
    <circle cx="30" cy="13" r="2" fill="#E9C46A" />
    <circle cx="23" cy="12" r="2.2" fill="#E9C46A" />
  </svg>
);

const Brand = () => (
  <div className="flex items-center justify-center gap-3">
    <Seal />
    <div>
      <div className="font-display text-[28px] leading-none text-[#E9C46A]">वंशम</div>
      <div className="font-accent italic text-sm tracking-[0.16em] text-[#D8BE8A]">REGISTRY</div>
    </div>
  </div>
);

const Divider = () => (
  <svg width="220" height="16" viewBox="0 0 260 18" aria-hidden="true" className="mx-auto my-3 block">
    <path d="M0 9h112M148 9h112" stroke="#A67420" strokeWidth="1.5" />
    <path d="M130 2l7 7-7 7-7-7z" fill="#7A1220" stroke="#A67420" />
  </svg>
);

const BackLink = ({ onClick }: { onClick: () => void }) => {
  const t = useT();
  return (
  <button
    type="button"
    onClick={onClick}
    className="mb-2 inline-flex items-center gap-2 text-[15px] font-semibold text-maroon transition hover:-translate-x-0.5 hover:text-maroon-deep"
  >
    <ArrowLeft className="size-4" /> {t("common.back")}
  </button>
  );
};

const Title = ({ children, sub }: { children: React.ReactNode; sub?: React.ReactNode }) => (
  <div className="text-center">
    <h2 className="font-display text-[26px] leading-snug text-maroon sm:text-3xl">{children}</h2>
    {sub && <p className="mt-1 text-[15px] text-[#5A3D26]">{sub}</p>}
    <Divider />
  </div>
);

const Field = ({
  icon,
  right,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement> & {
  icon?: React.ReactNode;
  right?: React.ReactNode;
}) => (
  <div className="relative">
    <input {...props} className="vs-input pr-12" />
    <div className="absolute right-4 top-1/2 -translate-y-1/2 text-maroon">
      {right ?? icon}
    </div>
  </div>
);

const Screen = ({
  id,
  children,
  maxWidth = 560,
}: {
  id: string;
  children: React.ReactNode;
  maxWidth?: number;
}) => (
  <motion.div
    key={id}
    variants={screenVariants}
    initial="initial"
    animate="animate"
    exit="exit"
    className="flex min-h-screen w-full flex-col items-center justify-center px-3 pb-10 pt-24"
  >
    <FarmaanScroll maxWidth={maxWidth + 84} paperClassName="px-6 py-8 sm:px-10">
      {children}
    </FarmaanScroll>
  </motion.div>
);

/* ───────────────────────── screens ───────────────────────── */

const IntroScreen = ({
  onStart,
  onLogin,
}: {
  onStart: () => void;
  onLogin: () => void;
}) => {
  const t = useT();
  return (
  <motion.div
    key="intro"
    variants={screenVariants}
    initial="initial"
    animate="animate"
    exit="exit"
    className="flex min-h-screen w-full flex-col items-center justify-center px-3 pb-10 pt-24"
  >
    <FarmaanScroll maxWidth={1060} paperClassName="px-6 pb-10 pt-8 sm:px-12">
      <div className="grid items-center gap-8 md:grid-cols-[1.05fr_1fr]">
        <div className="text-center md:text-left">
          <LanguageSelect className="mx-auto mb-5 max-w-xs md:mx-0" />
          <div className="font-accent text-sm italic tracking-[0.3em] text-[#8A5A1A]">
            ॥ शुभ वंशावली ॥
          </div>
          <h1 className="mt-2 font-display text-4xl leading-tight text-maroon sm:text-5xl">
            {t("auth.headline")}
          </h1>
          <Divider />
          <p className="text-[17px] leading-relaxed text-[#3A2214]">
            वंशम में परिवार की हर पीढ़ी, हर रिश्ता, हर याद एक वृक्ष की तरह
            संजोई जाती है — ताकि आने वाली संतानें अपने पूर्वजों को जान सकें।
          </p>
          <div className="mt-6 grid grid-cols-2 gap-3 text-left text-[15px] font-semibold text-[#3A2214]">
            {[
              [Users, "असीमित परिवार-सदस्य"],
              [ImageIcon, "चित्र व यादें"],
              [Dna, "डीएनए खोज"],
              [ShieldCheck, "सुरक्षित व निजी डेटा"],
            ].map(([Ic, t]) => {
              const I = Ic as typeof Users;
              return (
                <div key={t as string} className="flex items-center gap-2">
                  <span className="flex size-8 items-center justify-center rounded-full border border-gold-dark bg-parchment-light text-maroon">
                    <I className="size-4" />
                  </span>
                  {t as string}
                </div>
              );
            })}
          </div>
          <div className="mt-8 flex flex-wrap justify-center gap-4 md:justify-start">
            <button className="vs-btn" onClick={onStart}>
              {t("auth.start")}
            </button>
            <button className="vs-btn vs-btn-ghost" onClick={onLogin}>
              {t("auth.login")}
            </button>
          </div>
        </div>
        <div>
          <TreeArt maxWidth={480} />
          <p className="mt-1 text-center text-sm text-[#6B4A2E]">
            वृक्ष पर माउस ले जाइए — पत्तियाँ हवा में झूमेंगी।
          </p>
        </div>
      </div>
    </FarmaanScroll>
  </motion.div>
  );
};

const RegistrationForm = ({
  onLoginClick,
  onBack,
  onOtpSent,
}: {
  onLoginClick: () => void;
  onBack: () => void;
  onOtpSent: (data: {
    name: string;
    mobile_number: string;
    password?: string;
  }) => void;
}) => {
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    mobile_number: "",
    password: "",
  });
  const { mutate: sendOtp, isPending } = useSendOtp();
  const t = useT();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendOtp(
      { mobile_number: formData.mobile_number },
      { onSuccess: () => onOtpSent(formData) },
    );
  };

  return (
    <Screen id="registration" maxWidth={560}>
      <BackLink onClick={onBack} />
      <Title sub="परिवार का पहला पन्ना खोलिए">{t("auth.create")}</Title>
      <form className="space-y-4" onSubmit={handleSubmit}>
        <div>
          <p className="mb-1.5 text-sm font-semibold text-[#8A5A1A]">{t("auth.language")}</p>
          <LanguageSelect />
        </div>
        <Field
          type="text"
          placeholder={t("auth.name")}
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          icon={<UserIcon className="size-5" />}
          required
        />
        <Field
          type="tel"
          placeholder={t("auth.mobile")}
          value={formData.mobile_number}
          onChange={(e) =>
            setFormData({ ...formData, mobile_number: e.target.value })
          }
          icon={<Phone className="size-5" />}
          required
        />
        <Field
          type={showPassword ? "text" : "password"}
          placeholder={t("auth.password")}
          value={formData.password}
          onChange={(e) =>
            setFormData({ ...formData, password: e.target.value })
          }
          right={
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              aria-label="पासवर्ड दिखाएँ/छिपाएँ"
            >
              {showPassword ? <EyeOff className="size-5" /> : <Lock className="size-5" />}
            </button>
          }
          required
        />
        <div className="flex justify-center pt-3">
          <button type="submit" disabled={isPending} className="vs-btn w-full sm:w-auto sm:px-14">
            {isPending ? "…" : t("auth.getotp")}
          </button>
        </div>
        <p className="pt-1 text-center text-base text-[#5A3D26]">
          {t("auth.haveacc")}{" "}
          <button type="button" className="font-bold text-maroon hover:underline" onClick={onLoginClick}>
            {t("auth.login")}
          </button>
        </p>
      </form>
    </Screen>
  );
};

const LoginForm = ({
  onBackToRegister,
  onBack,
  onLoginSuccess,
}: {
  onBackToRegister: () => void;
  onBack: () => void;
  onLoginSuccess: (user: User) => void;
}) => {
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({ mobile_number: "", password: "" });
  const { mutate: login, isPending } = useLogin();
  const t = useT();

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    login(formData, { onSuccess: (data) => onLoginSuccess(data.user) });
  };

  return (
    <Screen id="login" maxWidth={540}>
      <BackLink onClick={onBack} />
      <Title sub={t("auth.welcomeback")}>{t("auth.login")}</Title>
      <form className="space-y-4" onSubmit={handleLogin}>
        <Field
          type="tel"
          placeholder={t("auth.mobile")}
          value={formData.mobile_number}
          onChange={(e) =>
            setFormData({ ...formData, mobile_number: e.target.value })
          }
          icon={<Phone className="size-5" />}
          required
        />
        <Field
          type={showPassword ? "text" : "password"}
          placeholder={t("auth.password")}
          value={formData.password}
          onChange={(e) =>
            setFormData({ ...formData, password: e.target.value })
          }
          right={
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              aria-label="पासवर्ड दिखाएँ/छिपाएँ"
            >
              {showPassword ? <Eye className="size-5" /> : <Lock className="size-5" />}
            </button>
          }
          required
        />
        <div className="flex justify-center pt-3">
          <button type="submit" disabled={isPending} className="vs-btn w-full sm:w-auto sm:px-16">
            {isPending ? "…" : t("auth.login")}
          </button>
        </div>
        <p className="pt-1 text-center text-base text-[#5A3D26]">
          {t("auth.noacc")}{" "}
          <button type="button" className="font-bold text-maroon hover:underline" onClick={onBackToRegister}>
            {t("auth.register")}
          </button>
        </p>
      </form>
    </Screen>
  );
};

const InviteScreen = ({
  heading,
  label,
  note,
  cta,
  inviteCode,
  setInviteCode,
  onBack,
  onNext,
  id,
}: {
  id: string;
  heading: string;
  label: string;
  note?: React.ReactNode;
  cta: string;
  inviteCode: string;
  setInviteCode: (value: string) => void;
  onBack: () => void;
  onNext: () => void;
}) => (
  <Screen id={id} maxWidth={520}>
    <BackLink onClick={onBack} />
    <Title>{heading}</Title>
    <label className="mb-2 block text-[17px] font-semibold text-maroon">{label}</label>
    <input
      type="text"
      value={inviteCode}
      onChange={(e) => setInviteCode(e.target.value)}
      placeholder="कोड यहाँ लिखिए"
      className="vs-input"
    />
    {note && <div className="mt-4 text-[15px] leading-relaxed text-[#5A3D26]">{note}</div>}
    <button className="vs-btn mt-7 w-full" onClick={onNext}>
      {cta}
    </button>
  </Screen>
);

const PaymentScreen = ({
  onBack,
  onPay,
}: {
  onBack: () => void;
  onPay: (planId: number) => void;
}) => {
  const { data: plans, isLoading } = usePlans("registration");
  const [planId, setPlanId] = useState<number | null>(null);
  const chosen = plans?.find((p) => p.id === planId) ?? plans?.[0];
  return (
  <Screen id="payment" maxWidth={640}>
    <BackLink onClick={onBack} />
    <Title sub="एक बार सहेजिए, पीढ़ियाँ पढ़ें">वंशावली का सदस्यता-पत्र</Title>
    <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
      <ul className="space-y-3.5 text-[17px] font-semibold text-[#3A2214]">
        {[
          ["👨‍👩‍👧‍👦", "5 पीढ़ियों तक"],
          ["👥", "असीमित परिवार-सदस्य"],
          ["🖼️", "चित्र व यादें"],
          ["🔒", "सुरक्षित व निजी डेटा"],
        ].map(([i, t]) => (
          <li key={t} className="flex items-center gap-3">
            <span className="text-2xl">{i}</span>
            {t}
          </li>
        ))}
      </ul>
      <div className="shrink-0 rounded-md border-2 border-gold-dark bg-parchment-light px-8 py-4 text-center shadow-[inset_0_0_20px_rgba(166,116,32,.25)]">
        <p className="text-base font-semibold text-[#8A5A1A]">शुल्क</p>
        <p className="font-display text-5xl text-maroon">{chosen ? `₹${chosen.amount.toLocaleString("en-IN")}` : "—"}</p>
        <p className="text-lg font-semibold text-[#8A5A1A]">{chosen?.duration_minutes ? `/${formatDuration(chosen.duration_minutes)}` : ""}</p>
      </div>
    </div>
    {plans && plans.length === 1 && plans[0].features && plans[0].features.length > 0 && (
      <PlanPoints points={plans[0].features} className="mt-5" />
    )}
    {plans && plans.length > 1 && (
      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        {plans.map((pl) => {
          const on = chosen?.id === pl.id;
          return (
            <button
              key={pl.id}
              type="button"
              onClick={() => setPlanId(pl.id)}
              className={`rounded-md border-2 p-3 text-left transition ${on ? "border-maroon bg-parchment-light shadow-md" : "border-gold-dark/50 bg-parchment-light/50 hover:bg-parchment-light"}`}
            >
              <p className="font-bold text-maroon">{pl.title}</p>
              {pl.description && <p className="text-sm text-[#5A3D26]">{pl.description}</p>}
              <PlanPoints points={pl.features} className="mt-2" />
              <p className="mt-2 font-display text-xl text-maroon">₹{pl.amount.toLocaleString("en-IN")}{pl.duration_minutes ? ` · ${formatDuration(pl.duration_minutes)}` : ""}</p>
            </button>
          );
        })}
      </div>
    )}
    <div className="mt-7 grid grid-cols-3 gap-3 text-center text-sm font-semibold text-[#3A2214]">
      {["UPI", "कार्ड", "नेट बैंकिंग"].map((m) => (
        <div key={m} className="rounded-md border border-gold-dark bg-parchment-light/70 py-3">
          {m}
        </div>
      ))}
    </div>
    <button className="vs-btn mt-8 w-full" disabled={!chosen} onClick={() => chosen && onPay(chosen.id)}>
      {isLoading ? "प्लान लोड हो रहे हैं…" : chosen ? "सुरक्षित भुगतान करें" : "अभी कोई प्लान उपलब्ध नहीं"}
    </button>
  </Screen>
  );
};

const FamilyChoiceScreen = ({
  onPayment,
  onJoinFamily,
}: {
  onPayment: () => void;
  onJoinFamily: () => void;
}) => {
  const t = useT();
  return (
  <Screen id="familyChoice" maxWidth={700}>
    <Title sub="आप आगे कैसे बढ़ना चाहेंगे?">{t("auth.choose")}</Title>
    <div className="grid gap-5 sm:grid-cols-2">
      {[
        {
          title: t("auth.newfamily"),
          badge: "पूर्ण अधिकार (एडमिन)",
          pts: ["पूरा नियंत्रण", "वंश वृक्ष संपादन", "सदस्यों का प्रबंधन"],
          on: onPayment,
        },
        {
          title: t("auth.joinfamily"),
          badge: "दर्शक अधिकार",
          pts: ["केवल देखना", "आमंत्रण आवश्यक"],
          on: onJoinFamily,
        },
      ].map((c) => (
        <div key={c.title} className="vs-card flex flex-col rounded-md p-5">
          <button className="vs-btn w-full" onClick={c.on}>
            {c.title}
          </button>
          <p className="mt-4 text-lg font-bold text-maroon">{c.badge}</p>
          <ul className="mt-1 space-y-1 text-[15px] text-[#3A2214]">
            {c.pts.map((p) => (
              <li key={p}>❖ {p}</li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  </Screen>
  );
};

const OtpScreen = ({
  mobileNumber,
  isRegistering,
  onVerify,
  onBack,
  onResend,
}: {
  mobileNumber?: string;
  isRegistering: boolean;
  onVerify: (otpValue: string) => void;
  onBack: () => void;
  onResend: () => void;
}) => {
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [resendTimer, setResendTimer] = useState(30);
  const t = useT();
  const otpInputRefs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    if (resendTimer > 0) {
      const timer = setTimeout(() => setResendTimer(resendTimer - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [resendTimer]);

  const handleOtpChange = (index: number, value: string) => {
    if (value.length > 1) value = value.slice(-1);
    if (!/^\d*$/.test(value)) return;
    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);
    if (value && index < 5) otpInputRefs.current[index + 1]?.focus();
  };

  const handleOtpKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      otpInputRefs.current[index - 1]?.focus();
    }
  };

  const handleResendOtp = () => {
    if (resendTimer === 0) {
      setResendTimer(30);
      setOtp(["", "", "", "", "", ""]);
      onResend();
    }
  };

  return (
    <Screen id="otp" maxWidth={500}>
      <BackLink onClick={onBack} />
      <Title sub={<>OTP भेजा गया: <b className="text-maroon">{mobileNumber}</b></>}>
        {t("auth.verify")}
      </Title>
      <div className="mb-8 flex justify-center gap-2 sm:gap-3">
        {otp.map((digit, index) => (
          <input
            key={index}
            ref={(el) => {
              otpInputRefs.current[index] = el;
            }}
            type="text"
            inputMode="numeric"
            maxLength={1}
            value={digit}
            onChange={(e) => handleOtpChange(index, e.target.value)}
            onKeyDown={(e) => handleOtpKeyDown(index, e)}
            aria-label={`अंक ${index + 1}`}
            className="vs-input !h-14 !w-11 !min-h-0 !px-0 text-center font-display text-2xl text-maroon sm:!w-13"
          />
        ))}
      </div>
      <div className="flex justify-center">
        <button
          className="vs-btn px-12"
          onClick={() => onVerify(otp.join(""))}
          disabled={isRegistering || otp.join("").length < 6}
        >
          {isRegistering ? "पंजीकरण हो रहा है…" : t("auth.verifybtn")}
        </button>
      </div>
      <div className="mt-5 text-center">
        {resendTimer > 0 ? (
          <p className="text-[#5A3D26]">
            {t("auth.resend")}: <span className="font-bold text-maroon">{resendTimer}s</span>
          </p>
        ) : (
          <button onClick={handleResendOtp} className="font-semibold text-maroon hover:underline">
            {t("auth.resend")}
          </button>
        )}
      </div>
    </Screen>
  );
};

/* ───────────────────────── page ───────────────────────── */

export default function RegistrationScreen() {
  const router = useRouter();
  const { data: user, isLoading: isSessionLoading } = useMe();
  const [isMounted, setIsMounted] = useState(false);
  const hasToken = isMounted ? Cookies.get("auth_token") : undefined;

  useEffect(() => {
    setIsMounted(true);
  }, []);

  useEffect(() => {
    if (isMounted && user && user.payment === 1) {
      router.push("/dashboard");
    }
  }, [user, router, isMounted]);

  const [showIntro, setShowIntro] = useState(true);
  const [showOtpScreen, setShowOtpScreen] = useState(false);
  const [showFamilyChoice, setShowFamilyChoice] = useState(false);
  const [showPayment, setShowPayment] = useState(false);
  const [showJoinFamily, setShowJoinFamily] = useState(false);
  const [inviteCode, setInviteCode] = useState("");
  const [showLogin, setShowLogin] = useState(false);
  const [showLoginInvite, setShowLoginInvite] = useState(false);

  const { mutateAsync: createOrder } = useCreateOrder();
  const { mutateAsync: verifyPayment } = useVerifyPayment();

  const handleRazorpayPayment = async (planId: number) => {
    if (typeof window === "undefined" || !(window as any).Razorpay) {
      toast.error(
        "Razorpay SDK is still loading. Please try again in a moment.",
      );
      return;
    }

    try {
      const orderData = await createOrder({ planId });

      if (!orderData || !orderData.success || !orderData.order) {
        console.error("[Payment] Order creation failed:", orderData);
        toast.error("Failed to initiate payment. Please try again.");
        return;
      }

      const options = {
        key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
        amount: orderData.order.amount,
        currency: orderData.order.currency,
        name: "Vansham",
        description: "Family Tree Subscription",
        order_id: orderData.order.id,
        handler: async (response: any) => {
          try {
            const verification = await verifyPayment({
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            });

            if (verification.success) {
              router.push("/dashboard");
            } else {
              console.error("[Payment] Verification failed:", verification.message);
              toast.error(
                verification.message || "Payment verification failed.",
              );
            }
          } catch (err) {
            console.error("[Payment] Verification error:", err);
            toast.error("Payment verification failed. Please contact support.");
          }
        },
        prefill: {
          name: user?.name || registrationData?.name || "",
          contact: user?.mobile_number || registrationData?.mobile_number || "",
        },
        theme: {
          color: "#7a1220",
        },
        modal: {
          ondismiss: () => {
            console.log("[Payment] Checkout modal dismissed by user");
          },
        },
      };

      const rzp = new (window as any).Razorpay(options);
      rzp.on("payment.failed", (response: any) => {
        console.error("[Payment] Payment failed event:", response.error);
        toast.error(`Payment failed: ${response.error.description}`);
      });
      rzp.open();
    } catch (err) {
      console.error("[Payment] Critical initiation error:", err);
      toast.error("An unexpected error occurred. Please try again.");
    }
  };

  const [registrationData, setRegistrationData] = useState<{
    name: string;
    mobile_number: string;
    password?: string;
  } | null>(null);

  const { mutate: sendOtp } = useSendOtp();
  const { mutate: register, isPending: isRegistering } = useRegister();

  const handleVerifyOtp = (otpValue: string) => {
    if (registrationData && otpValue.length === 6) {
      register(
        { ...registrationData, otp: otpValue },
        { onSuccess: () => setShowFamilyChoice(true) },
      );
    }
  };

  const Splash = (
    <div className="relative flex min-h-screen w-full items-center justify-center bg-[#1C090C]">
      <SacredBg dark fixed cx="50%" cy="50%" size={620} />
      <div className="relative z-10 flex flex-col items-center gap-4">
        <div className="size-14 animate-spin rounded-full border-4 border-gold/30 border-t-gold" />
        <span className="font-display text-xl text-gold-light">वंशम</span>
      </div>
    </div>
  );

  if (isMounted && hasToken && isSessionLoading) return Splash;
  if (isMounted && hasToken && !isSessionLoading && user && user.payment === 1) {
    return <div className="min-h-screen w-full bg-[#1C090C]" />;
  }

  const noOverlay = !showJoinFamily && !showPayment && !showFamilyChoice;

  return (
    <div
      className="relative min-h-screen w-full overflow-x-hidden"
      style={{
        background:
          "radial-gradient(ellipse at 50% 0%, #4A1520 0%, #2E0F14 45%, #1C090C 100%)",
      }}
    >
      <SacredBg dark fixed cx="50%" cy="34%" size={1150} stars />

      {!showIntro && (
        <div className="absolute left-1/2 top-4 z-40 -translate-x-1/2">
          <Brand />
        </div>
      )}

      <div className="relative z-10">
        <AnimatePresence mode="wait">
          {showJoinFamily ? (
            <InviteScreen
              key="join"
              id="joinFamily"
              heading="मौजूदा परिवार से जुड़िए"
              label="आमंत्रण कोड दर्ज कीजिए"
              note={
                <>
                  <p>इस आमंत्रण से आपको केवल देखने का अधिकार मिलेगा।</p>
                  <p>आप परिवार का डेटा संपादित नहीं कर सकेंगे।</p>
                  <p className="mt-2">
                    आमंत्रण नहीं है?{" "}
                    <span className="font-bold text-maroon">अपने परिवार के एडमिन से माँगिए</span>
                  </p>
                </>
              }
              cta="परिवार से जुड़िए"
              inviteCode={inviteCode}
              setInviteCode={setInviteCode}
              onBack={() => setShowJoinFamily(false)}
              onNext={() => router.push("/dashboard")}
            />
          ) : showPayment ? (
            <PaymentScreen
              key="pay"
              onBack={() => setShowPayment(false)}
              onPay={handleRazorpayPayment}
            />
          ) : showFamilyChoice ? (
            <FamilyChoiceScreen
              key="choice"
              onPayment={() => setShowPayment(true)}
              onJoinFamily={() => setShowJoinFamily(true)}
            />
          ) : showOtpScreen ? (
            <OtpScreen
              key="otp"
              mobileNumber={registrationData?.mobile_number}
              isRegistering={isRegistering}
              onVerify={handleVerifyOtp}
              onBack={() => setShowOtpScreen(false)}
              onResend={() => {
                if (registrationData?.mobile_number) {
                  sendOtp({ mobile_number: registrationData.mobile_number });
                }
              }}
            />
          ) : showLoginInvite ? (
            <InviteScreen
              key="loginInvite"
              id="loginInvite"
              heading="आमंत्रण कोड दर्ज कीजिए"
              label="आपके परिवार का आमंत्रण कोड"
              cta="डैशबोर्ड पर जाइए"
              inviteCode={inviteCode}
              setInviteCode={setInviteCode}
              onBack={() => setShowLoginInvite(false)}
              onNext={() => router.push("/dashboard")}
            />
          ) : showLogin ? (
            <LoginForm
              key="login"
              onBack={() => {
                setShowLogin(false);
                setShowIntro(true);
              }}
              onBackToRegister={() => setShowLogin(false)}
              onLoginSuccess={(u) => {
                if (u.payment === 0) {
                  setShowFamilyChoice(true);
                  setShowLogin(false);
                } else {
                  setShowLogin(false);
                  router.push("/dashboard");
                }
              }}
            />
          ) : showIntro ? (
            <LandingPage
              key="intro"
              onStart={() => setShowIntro(false)}
              onLogin={() => {
                setShowIntro(false);
                setShowLogin(true);
              }}
            />
          ) : (
            noOverlay && (
              <RegistrationForm
                key="register"
                onBack={() => setShowIntro(true)}
                onLoginClick={() => setShowLogin(true)}
                onOtpSent={(data) => {
                  setRegistrationData(data);
                  setShowOtpScreen(true);
                }}
              />
            )
          )}
        </AnimatePresence>
      </div>

      <Script
        id="razorpay-checkout-js"
        src="https://checkout.razorpay.com/v1/checkout.js"
        strategy="lazyOnload"
      />
    </div>
  );
}
