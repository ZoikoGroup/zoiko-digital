"use client";

import { useState, type FormEvent } from "react";
import Image from "next/image";
import ZoikoLogoMark from "./ZoikoLogoMark";

type AuthTab = "login" | "register" | "reset";

const FONT_IBM = { fontFamily: "var(--font-ibm-plex-sans), sans-serif" };
const FONT_MANROPE = { fontFamily: "var(--font-manrope), sans-serif" };
const FONT_POPPINS = { fontFamily: "var(--font-poppins), sans-serif" };

const INPUT_CLASS =
  "signin-input min-h-[43.33px] w-full rounded-[6px] border border-[#DDE3EA] bg-white px-[14.83px] py-2 text-[13.3px] font-normal leading-[17.29px] text-[#14213D] placeholder:text-[#8A94A6] focus:border-[#005870] focus:outline-none focus:ring-1 focus:ring-[#005870]";

const PASSWORD_INPUT_CLASS =
  "signin-input min-h-[43.33px] w-full rounded-[6px] border border-[#DDE3EA] bg-white py-2 pl-[14.83px] pr-[48.17px] text-[13.3px] font-normal leading-[17.29px] text-[#14213D] placeholder:text-[#8A94A6] focus:border-[#005870] focus:outline-none focus:ring-1 focus:ring-[#005870]";

export default function SignInClient() {
  const [activeTab, setActiveTab] = useState<AuthTab>("login");
  const [showPassword, setShowPassword] = useState(false);
  const [showRegisterPassword, setShowRegisterPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);

  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");

  const [registerName, setRegisterName] = useState("");
  const [registerEmail, setRegisterEmail] = useState("");
  const [registerPassword, setRegisterPassword] = useState("");

  const [resetEmail, setResetEmail] = useState("");
  const [statusMessage, setStatusMessage] = useState<{
    tab: AuthTab;
    tone: "info" | "error";
    text: string;
  } | null>(null);

  const switchTab = (tab: AuthTab) => {
    setActiveTab(tab);
    setStatusMessage(null);
  };

  const handleLoginSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!loginEmail.trim() || !loginPassword) {
      setStatusMessage({
        tab: "login",
        tone: "error",
        text: "Please enter both your email address and password.",
      });
      return;
    }
    setStatusMessage({
      tab: "login",
      tone: "info",
      text: "Authentication service is not connected in this preview environment.",
    });
  };

  const handleRegisterSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!registerName.trim() || !registerEmail.trim() || !registerPassword) {
      setStatusMessage({
        tab: "register",
        tone: "error",
        text: "Please complete all required fields.",
      });
      return;
    }
    setStatusMessage({
      tab: "register",
      tone: "info",
      text: "Account registration is not connected in this preview environment.",
    });
  };

  const handleResetSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!resetEmail.trim()) {
      setStatusMessage({
        tab: "reset",
        tone: "error",
        text: "Please enter your email address.",
      });
      return;
    }
    setStatusMessage({
      tab: "reset",
      tone: "info",
      text: "Password reset delivery is not connected in this preview environment.",
    });
  };

  const handleSocialClick = (provider: "Microsoft" | "Google") => {
    setStatusMessage({
      tab: activeTab,
      tone: "info",
      text: `${provider} sign-in is not connected in this preview environment.`,
    });
  };

  const tabIndicatorLeft =
    activeTab === "login"
      ? "0px"
      : activeTab === "register"
        ? "136.31px"
        : "272.11px";

  const tabIndicatorWidth =
    activeTab === "login"
      ? "136.31px"
      : activeTab === "register"
        ? "135.8px"
        : "135.99px";

  const currentStatus =
    statusMessage && statusMessage.tab === activeTab ? statusMessage : null;

  return (
    <section
      aria-label="Zoiko Digital Sign in"
      className="relative w-full overflow-x-clip bg-[#000511]"
    >
      {/* Keep browser autofill readable on pure white Figma inputs */}
      <style>{`
        .signin-input:-webkit-autofill,
        .signin-input:-webkit-autofill:hover,
        .signin-input:-webkit-autofill:focus,
        .signin-input:-webkit-autofill:active {
          -webkit-box-shadow: 0 0 0 1000px #ffffff inset;
          box-shadow: 0 0 0 1000px #ffffff inset;
          -webkit-text-fill-color: #14213d;
          caret-color: #14213d;
          transition: background-color 9999s ease-in-out 0s;
        }
      `}</style>

      {/* Seamless cosmic backdrop for <1280px (high zoom, tablet, mobile) and ultrawide wings */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_0%,#04285b_0%,#01102a_42%,#000511_100%)] xl:bg-[radial-gradient(ellipse_at_50%_50%,#021433_0%,#000511_78%)]"
      />

      {/* Locked 1440×838 coordinate stage at xl+ so hero artwork text, logo pill, and auth card never drift or collide */}
      <div className="relative z-10 mx-auto flex w-full max-w-[1440px] flex-col items-center gap-7 px-4 py-9 sm:px-6 xl:block xl:aspect-[1440/838] xl:min-h-[744px] xl:p-0 min-[1440px]:aspect-auto min-[1440px]:min-h-[838px]">
        {/* Desktop hero artwork locked strictly to the 1440×838 stage so baked text never shifts or crops on 80%–110% zoom */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 hidden select-none xl:block"
        >
          <Image
            src="/images/sign-in/sign-in-hero-bg.webp"
            alt=""
            fill
            sizes="(min-width: 1440px) 1440px, 100vw"
            priority
            className="object-cover object-center"
          />
          {/* Soft edge fade only when viewport exceeds 1440px (e.g. 80% / 90% zoom) */}
          <div className="pointer-events-none absolute inset-y-0 left-0 hidden w-16 bg-gradient-to-r from-[#000511] to-transparent min-[1441px]:block" />
          <div className="pointer-events-none absolute inset-y-0 right-0 hidden w-16 bg-gradient-to-l from-[#000511] to-transparent min-[1441px]:block" />
        </div>

        {/* Glass Zoiko Digital logo capsule (Figma node 4322:199) */}
        <div
          className="relative aspect-[232/87.29] w-[min(232px,70vw)] shrink-0 overflow-hidden rounded-[20px] xl:absolute xl:left-[3.4%] xl:top-[3.82%] xl:w-[clamp(192px,16.11vw,232px)] min-[1440px]:left-[49px] min-[1440px]:top-[32px] min-[1440px]:h-[87.29px] min-[1440px]:w-[232px]"
          style={{
            background:
              "radial-gradient(ellipse 84% 78% at 50% 50%, rgba(235, 238, 242, 0.94) 0%, rgba(226, 230, 234, 0.9) 55%, rgba(120, 128, 138, 0.65) 82%, rgba(28, 36, 48, 0.55) 100%)",
            boxShadow:
              "inset 0 0 0 1px rgba(215, 222, 232, 0.65), inset 0 -10px 18px rgba(4, 8, 18, 0.55), inset 10px 0 18px rgba(4, 8, 18, 0.45), inset -10px 0 18px rgba(4, 8, 18, 0.45), inset 0 8px 14px rgba(4, 8, 18, 0.36), 0 8px 24px rgba(0, 0, 0, 0.32)",
          }}
        >
          <ZoikoLogoMark className="absolute left-[9.05%] top-[14.89%] block h-[73.89%] w-[84.48%]" />
        </div>

        {/* Auth Card (Figma node 4322:103: x=859, y=71, w=473, min-h=696) */}
        <div
          className="relative flex w-full max-w-[473px] flex-col items-center rounded-[24px] bg-white px-3.5 pb-[18.33px] pt-[5px] sm:px-[18.33px] xl:absolute xl:right-[28px] xl:top-1/2 xl:w-[448px] xl:-translate-y-1/2 min-[1360px]:right-[48px] min-[1360px]:w-[473px] min-[1440px]:left-[859px] min-[1440px]:right-auto min-[1440px]:top-[71px] min-[1440px]:min-h-[696px] min-[1440px]:translate-y-0"
          style={{
            boxShadow:
              "0px 24px 60px -30px rgba(15, 30, 60, 0.18), 0px 1px 2px 0px rgba(15, 30, 60, 0.04)",
          }}
        >
          {/* Account Tablist (Figma node 4322:106) */}
          <div className="relative z-20 flex min-h-[50.83px] w-full max-w-[406.67px] items-center">
            <div
              role="tablist"
              aria-label="Account"
              className="relative flex min-h-[50.83px] w-full items-stretch"
              style={FONT_IBM}
            >
              <button
                type="button"
                role="tab"
                id="tab-login"
                aria-selected={activeTab === "login"}
                aria-controls="tabpanel-login"
                onClick={() => switchTab("login")}
                className={`relative flex min-w-0 flex-1 cursor-pointer items-center justify-center px-1 pb-2 pt-[12px] text-center text-[13px] leading-[18px] transition-colors sm:w-[136.31px] sm:flex-none sm:whitespace-nowrap sm:px-0 sm:pb-0 sm:pt-[4px] sm:text-[15px] sm:leading-[19.5px] ${
                  activeTab === "login"
                    ? "font-semibold text-[#005870]"
                    : "font-medium text-[#1F2937] hover:text-[#005870]"
                }`}
              >
                Login
              </button>

              <button
                type="button"
                role="tab"
                id="tab-register"
                aria-selected={activeTab === "register"}
                aria-controls="tabpanel-register"
                onClick={() => switchTab("register")}
                className={`relative flex min-w-0 flex-1 cursor-pointer items-center justify-center px-1 pb-2 pt-[12px] text-center text-[13px] leading-[18px] transition-colors sm:w-[135.8px] sm:flex-none sm:whitespace-nowrap sm:px-0 sm:pb-0 sm:pt-[4px] sm:text-[15px] sm:leading-[19.5px] ${
                  activeTab === "register"
                    ? "font-semibold text-[#005870]"
                    : "font-medium text-[#1F2937] hover:text-[#005870]"
                }`}
              >
                Register
              </button>

              <button
                type="button"
                role="tab"
                id="tab-reset"
                aria-selected={activeTab === "reset"}
                aria-controls="tabpanel-reset"
                onClick={() => switchTab("reset")}
                className={`relative flex min-w-0 flex-1 cursor-pointer items-center justify-center px-1.5 pb-2 pt-[12px] text-center text-[12.5px] leading-[16px] transition-colors sm:w-[135.99px] sm:flex-none sm:whitespace-nowrap sm:px-0 sm:pb-0 sm:pt-[4px] sm:text-[15px] sm:leading-[19.5px] ${
                  activeTab === "reset"
                    ? "font-semibold text-[#005870]"
                    : "font-medium text-[#1F2937] hover:text-[#005870]"
                }`}
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute left-0 top-1/2 h-[18.33px] w-[0.83px] -translate-y-1/2 bg-[#DDE3EA] sm:top-[15.91px] sm:translate-y-0"
                />
                Reset Password
              </button>

              {/* Desktop pixel-exact active tab indicator bar (Figma node 4322:109) */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-[48px] hidden h-[3.33px] rounded-[2px] bg-[#005870] transition-all duration-200 sm:block"
                style={{
                  left: tabIndicatorLeft,
                  width: tabIndicatorWidth,
                }}
              />
              {/* Mobile active indicator bar */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute bottom-0 h-[3.33px] w-1/3 rounded-[2px] bg-[#005870] transition-all duration-200 sm:hidden"
                style={{
                  left:
                    activeTab === "login"
                      ? "0%"
                      : activeTab === "register"
                        ? "33.3333%"
                        : "66.6666%",
                }}
              />
            </div>
          </div>

          {/* Inner Panel Wrapper (Figma node 4322:116) */}
          <div className="relative z-10 mt-[0.8px] w-full rounded-[18px] bg-white min-[1440px]:min-h-[626px]">
            {/* Inner shadow ring starting 13.63px below panel top (Figma node 4322:117) */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-[-0.5px] bottom-[6.37px] top-[13.63px] rounded-[18px]"
              style={{
                boxShadow:
                  "0px 10px 30px -18px rgba(15, 30, 60, 0.14), 0px 0px 0px 1px #F0F3F7",
              }}
            />

            {/* ===================== LOGIN TABPANEL ===================== */}
            {activeTab === "login" && (
              <div
                role="tabpanel"
                id="tabpanel-login"
                aria-labelledby="tab-login"
                className="relative px-4 pb-7 pt-9 sm:px-[33.01px] sm:pt-[41px] min-[1440px]:min-h-[626px] min-[1440px]:pb-[21.71px]"
              >
                <h1
                  className="text-[32px] font-extrabold leading-[36px] tracking-[-1px] text-[#0E2148] sm:text-[41.7px] sm:leading-[45px] sm:tracking-[-1.25px]"
                  style={FONT_MANROPE}
                >
                  Welcome back!
                </h1>

                <p
                  className="mt-[7.67px] text-[15px] font-normal leading-[20.54px] text-[#6B7A90] sm:text-[15.8px]"
                  style={FONT_IBM}
                >
                  Access your zoiko digital account securely.
                </p>

                <form
                  onSubmit={handleLoginSubmit}
                  noValidate
                  className="mt-[21.21px] flex flex-col gap-[11.7px]"
                  style={FONT_IBM}
                >
                  {/* Email address */}
                  <div className="flex flex-col gap-[6.67px]">
                    <label
                      htmlFor="login-email"
                      className="text-[14.2px] font-medium leading-[18.46px] text-[#14213D]"
                    >
                      Email address
                    </label>
                    <input
                      id="login-email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      value={loginEmail}
                      onChange={(e) => setLoginEmail(e.target.value)}
                      placeholder="name@company.com"
                      className={INPUT_CLASS}
                    />
                  </div>

                  {/* Password */}
                  <div className="flex flex-col gap-[6.67px]">
                    <label
                      htmlFor="login-password"
                      className="text-[14.2px] font-medium leading-[18.46px] text-[#14213D]"
                    >
                      Password
                    </label>
                    <div className="relative">
                      <input
                        id="login-password"
                        name="password"
                        type={showPassword ? "text" : "password"}
                        autoComplete="current-password"
                        value={loginPassword}
                        onChange={(e) => setLoginPassword(e.target.value)}
                        placeholder="Enter your password"
                        className={PASSWORD_INPUT_CLASS}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        aria-label={
                          showPassword ? "Hide password" : "Show password"
                        }
                        aria-pressed={showPassword}
                        className="absolute right-[6.67px] top-1/2 flex h-[35px] w-[35px] -translate-y-1/2 cursor-pointer items-center justify-center rounded-[8px] transition-colors hover:bg-[#F3F6F9] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#005870]"
                      >
                        <Image
                          src="/images/sign-in/icon-eye.svg"
                          alt=""
                          width={20}
                          height={20}
                          className="h-[20px] w-[20px]"
                        />
                      </button>
                    </div>
                  </div>

                  {/* Remember me & Forgot password */}
                  <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2 pb-[6.63px] pt-[3.3px]">
                    <label
                      htmlFor="remember-me"
                      className="flex cursor-pointer select-none items-center gap-[10px]"
                    >
                      <span className="relative flex h-[20px] w-[20px] shrink-0 items-center justify-center">
                        <input
                          id="remember-me"
                          type="checkbox"
                          checked={rememberMe}
                          onChange={(e) => setRememberMe(e.target.checked)}
                          className="peer h-[20px] w-[20px] cursor-pointer appearance-none rounded-[4px] border-2 border-[#DDE3EA] bg-white transition-colors checked:border-[#0A6EBD] checked:bg-[#0A6EBD] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0A6EBD]/40"
                        />
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute top-[3.8px] hidden h-[6px] w-[10px] -rotate-45 border-b-2 border-l-2 border-white peer-checked:block"
                        />
                      </span>
                      <span className="text-[13.3px] font-normal leading-[17.29px] text-[#14213D]">
                        Remember me for 30 days
                      </span>
                    </label>

                    <button
                      type="button"
                      onClick={() => switchTab("reset")}
                      className="cursor-pointer text-center text-[13.3px] font-normal leading-[17.29px] text-[#2A8682] transition-opacity hover:underline"
                    >
                      Forgot password?
                    </button>
                  </div>

                  {/* Submit Button */}
                  <button
                    type="submit"
                    className="min-h-[46.67px] w-full cursor-pointer rounded-[6px] bg-[#005870] px-3 py-2 text-center text-[16.7px] font-semibold leading-[21.71px] text-white transition-colors hover:bg-[#00485c] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#005870] focus-visible:ring-offset-2"
                    style={{
                      boxShadow: "0px 8px 18px -10px rgba(10, 110, 189, 0.7)",
                    }}
                  >
                    Log In
                  </button>
                </form>

                {currentStatus && (
                  <p
                    role="status"
                    className={`mt-2.5 rounded-[6px] px-3 py-2 text-[12.5px] leading-[17px] ${
                      currentStatus.tone === "error"
                        ? "bg-red-50 text-red-700"
                        : "bg-[#F3F6F9] text-[#14213D]"
                    }`}
                    style={FONT_IBM}
                  >
                    {currentStatus.text}
                  </p>
                )}

                {/* Divider: or continue with (Figma node 4322:143) */}
                <div
                  className={`${
                    currentStatus ? "mt-3.5" : "mt-[37.5px]"
                  } flex items-center gap-[10px]`}
                  style={FONT_IBM}
                >
                  <span
                    aria-hidden="true"
                    className="h-[0.83px] flex-1 bg-[#DDE3EA]"
                  />
                  <span className="shrink-0 text-[12.5px] font-normal leading-[16.25px] text-[#6B7280]">
                    or continue with
                  </span>
                  <span
                    aria-hidden="true"
                    className="h-[0.83px] flex-1 bg-[#DDE3EA]"
                  />
                </div>

                {/* SSO Buttons (Figma nodes 4322:118 & 4322:127) */}
                <div
                  className="mt-[21px] flex flex-col gap-[10px]"
                  style={FONT_POPPINS}
                >
                  <button
                    type="button"
                    onClick={() => handleSocialClick("Microsoft")}
                    className="flex min-h-[50px] w-full cursor-pointer items-center gap-4 rounded-[6px] border border-[#D9DFEA] bg-white px-[18px] py-2 text-left transition-colors hover:border-[#b9c4d6] hover:bg-[#F9FBFD] sm:gap-[20px]"
                  >
                    <Image
                      src="/images/sign-in/icon-microsoft.svg"
                      alt=""
                      width={28}
                      height={28}
                      className="h-[28px] w-[28px] shrink-0"
                    />
                    <span className="min-w-0 flex-1 text-[14px] font-medium leading-[21px] text-[#14213D]">
                      Continue with Microsoft
                    </span>
                    <span
                      aria-hidden="true"
                      className="shrink-0 text-[17px] font-medium leading-[25.5px] text-[#5E6B85]"
                    >
                      ›
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleSocialClick("Google")}
                    className="flex min-h-[50px] w-full cursor-pointer items-center gap-4 rounded-[6px] border border-[#D9DFEA] bg-white px-[18px] py-2 text-left transition-colors hover:border-[#b9c4d6] hover:bg-[#F9FBFD] sm:gap-[20px]"
                  >
                    <Image
                      src="/images/sign-in/icon-google.svg"
                      alt=""
                      width={28}
                      height={28}
                      className="h-[28px] w-[28px] shrink-0"
                    />
                    <span className="min-w-0 flex-1 text-[14px] font-medium leading-[21px] text-[#14213D]">
                      Continue with Google
                    </span>
                    <span
                      aria-hidden="true"
                      className="shrink-0 text-[17px] font-medium leading-[25.5px] text-[#5E6B85]"
                    >
                      ›
                    </span>
                  </button>
                </div>

                {/* Bottom Prompt (Figma node 4322:176) */}
                <div
                  className="mt-[22px] flex flex-wrap items-center justify-center gap-x-[6.67px] gap-y-1 text-center"
                  style={FONT_IBM}
                >
                  <span className="text-[15px] font-normal leading-[19.5px] text-[#14213D]">
                    Don’t have an account?
                  </span>
                  <button
                    type="button"
                    onClick={() => switchTab("register")}
                    className="cursor-pointer text-[15px] font-semibold leading-[19.5px] text-[#005870] hover:underline"
                  >
                    Register
                  </button>
                </div>
              </div>
            )}

            {/* ===================== REGISTER TABPANEL ===================== */}
            {activeTab === "register" && (
              <div
                role="tabpanel"
                id="tabpanel-register"
                aria-labelledby="tab-register"
                className="relative px-4 pb-7 pt-9 sm:px-[33.01px] sm:pt-[41px] min-[1440px]:min-h-[626px]"
              >
                <h1
                  className="text-[32px] font-extrabold leading-[36px] tracking-[-1px] text-[#0E2148] sm:text-[41.7px] sm:leading-[45px] sm:tracking-[-1.25px]"
                  style={FONT_MANROPE}
                >
                  Create account
                </h1>

                <p
                  className="mt-[7.67px] text-[15px] font-normal leading-[20.54px] text-[#6B7A90] sm:text-[15.8px]"
                  style={FONT_IBM}
                >
                  Get started with your zoiko digital account.
                </p>

                <form
                  onSubmit={handleRegisterSubmit}
                  noValidate
                  className="mt-[21.21px] flex flex-col gap-[11.7px]"
                  style={FONT_IBM}
                >
                  <div className="flex flex-col gap-[6.67px]">
                    <label
                      htmlFor="register-name"
                      className="text-[14.2px] font-medium leading-[18.46px] text-[#14213D]"
                    >
                      Full name
                    </label>
                    <input
                      id="register-name"
                      name="name"
                      type="text"
                      autoComplete="name"
                      value={registerName}
                      onChange={(e) => setRegisterName(e.target.value)}
                      placeholder="Your full name"
                      className={INPUT_CLASS}
                    />
                  </div>

                  <div className="flex flex-col gap-[6.67px]">
                    <label
                      htmlFor="register-email"
                      className="text-[14.2px] font-medium leading-[18.46px] text-[#14213D]"
                    >
                      Email address
                    </label>
                    <input
                      id="register-email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      value={registerEmail}
                      onChange={(e) => setRegisterEmail(e.target.value)}
                      placeholder="name@company.com"
                      className={INPUT_CLASS}
                    />
                  </div>

                  <div className="flex flex-col gap-[6.67px]">
                    <label
                      htmlFor="register-password"
                      className="text-[14.2px] font-medium leading-[18.46px] text-[#14213D]"
                    >
                      Password
                    </label>
                    <div className="relative">
                      <input
                        id="register-password"
                        name="password"
                        type={showRegisterPassword ? "text" : "password"}
                        autoComplete="new-password"
                        value={registerPassword}
                        onChange={(e) => setRegisterPassword(e.target.value)}
                        placeholder="Create a password"
                        className={PASSWORD_INPUT_CLASS}
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setShowRegisterPassword((prev) => !prev)
                        }
                        aria-label={
                          showRegisterPassword
                            ? "Hide password"
                            : "Show password"
                        }
                        aria-pressed={showRegisterPassword}
                        className="absolute right-[6.67px] top-1/2 flex h-[35px] w-[35px] -translate-y-1/2 cursor-pointer items-center justify-center rounded-[8px] transition-colors hover:bg-[#F3F6F9] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#005870]"
                      >
                        <Image
                          src="/images/sign-in/icon-eye.svg"
                          alt=""
                          width={20}
                          height={20}
                          className="h-[20px] w-[20px]"
                        />
                      </button>
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="mt-2 min-h-[46.67px] w-full cursor-pointer rounded-[6px] bg-[#005870] px-3 py-2 text-center text-[16.7px] font-semibold leading-[21.71px] text-white transition-colors hover:bg-[#00485c] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#005870] focus-visible:ring-offset-2"
                    style={{
                      boxShadow: "0px 8px 18px -10px rgba(10, 110, 189, 0.7)",
                    }}
                  >
                    Create Account
                  </button>
                </form>

                {currentStatus && (
                  <p
                    role="status"
                    className={`mt-2.5 rounded-[6px] px-3 py-2 text-[12.5px] leading-[17px] ${
                      currentStatus.tone === "error"
                        ? "bg-red-50 text-red-700"
                        : "bg-[#F3F6F9] text-[#14213D]"
                    }`}
                    style={FONT_IBM}
                  >
                    {currentStatus.text}
                  </p>
                )}

                <div
                  className="mt-5 flex items-center gap-[10px]"
                  style={FONT_IBM}
                >
                  <span
                    aria-hidden="true"
                    className="h-[0.83px] flex-1 bg-[#DDE3EA]"
                  />
                  <span className="shrink-0 text-[12.5px] font-normal leading-[16.25px] text-[#6B7280]">
                    or continue with
                  </span>
                  <span
                    aria-hidden="true"
                    className="h-[0.83px] flex-1 bg-[#DDE3EA]"
                  />
                </div>

                <div
                  className="mt-[14px] flex flex-col gap-[10px]"
                  style={FONT_POPPINS}
                >
                  <button
                    type="button"
                    onClick={() => handleSocialClick("Microsoft")}
                    className="flex min-h-[50px] w-full cursor-pointer items-center gap-4 rounded-[6px] border border-[#D9DFEA] bg-white px-[18px] py-2 text-left transition-colors hover:border-[#b9c4d6] hover:bg-[#F9FBFD] sm:gap-[20px]"
                  >
                    <Image
                      src="/images/sign-in/icon-microsoft.svg"
                      alt=""
                      width={28}
                      height={28}
                      className="h-[28px] w-[28px] shrink-0"
                    />
                    <span className="min-w-0 flex-1 text-[14px] font-medium leading-[21px] text-[#14213D]">
                      Continue with Microsoft
                    </span>
                    <span
                      aria-hidden="true"
                      className="shrink-0 text-[17px] font-medium leading-[25.5px] text-[#5E6B85]"
                    >
                      ›
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleSocialClick("Google")}
                    className="flex min-h-[50px] w-full cursor-pointer items-center gap-4 rounded-[6px] border border-[#D9DFEA] bg-white px-[18px] py-2 text-left transition-colors hover:border-[#b9c4d6] hover:bg-[#F9FBFD] sm:gap-[20px]"
                  >
                    <Image
                      src="/images/sign-in/icon-google.svg"
                      alt=""
                      width={28}
                      height={28}
                      className="h-[28px] w-[28px] shrink-0"
                    />
                    <span className="min-w-0 flex-1 text-[14px] font-medium leading-[21px] text-[#14213D]">
                      Continue with Google
                    </span>
                    <span
                      aria-hidden="true"
                      className="shrink-0 text-[17px] font-medium leading-[25.5px] text-[#5E6B85]"
                    >
                      ›
                    </span>
                  </button>
                </div>

                <div
                  className="mt-4 flex flex-wrap items-center justify-center gap-x-[6.67px] gap-y-1 text-center"
                  style={FONT_IBM}
                >
                  <span className="text-[15px] font-normal leading-[19.5px] text-[#14213D]">
                    Already have an account?
                  </span>
                  <button
                    type="button"
                    onClick={() => switchTab("login")}
                    className="cursor-pointer text-[15px] font-semibold leading-[19.5px] text-[#005870] hover:underline"
                  >
                    Login
                  </button>
                </div>
              </div>
            )}

            {/* ===================== RESET PASSWORD TABPANEL ===================== */}
            {activeTab === "reset" && (
              <div
                role="tabpanel"
                id="tabpanel-reset"
                aria-labelledby="tab-reset"
                className="relative px-4 pb-7 pt-9 sm:px-[33.01px] sm:pt-[41px] min-[1440px]:min-h-[626px]"
              >
                <h1
                  className="text-[32px] font-extrabold leading-[36px] tracking-[-1px] text-[#0E2148] sm:text-[41.7px] sm:leading-[45px] sm:tracking-[-1.25px]"
                  style={FONT_MANROPE}
                >
                  Reset password
                </h1>

                <p
                  className="mt-[7.67px] text-[15px] font-normal leading-[20.54px] text-[#6B7A90] sm:text-[15.8px]"
                  style={FONT_IBM}
                >
                  Enter your email to receive a password reset link.
                </p>

                <form
                  onSubmit={handleResetSubmit}
                  noValidate
                  className="mt-[21.21px] flex flex-col gap-[16px]"
                  style={FONT_IBM}
                >
                  <div className="flex flex-col gap-[6.67px]">
                    <label
                      htmlFor="reset-email"
                      className="text-[14.2px] font-medium leading-[18.46px] text-[#14213D]"
                    >
                      Email address
                    </label>
                    <input
                      id="reset-email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      value={resetEmail}
                      onChange={(e) => setResetEmail(e.target.value)}
                      placeholder="name@company.com"
                      className={INPUT_CLASS}
                    />
                  </div>

                  <button
                    type="submit"
                    className="min-h-[46.67px] w-full cursor-pointer rounded-[6px] bg-[#005870] px-3 py-2 text-center text-[16.7px] font-semibold leading-[21.71px] text-white transition-colors hover:bg-[#00485c] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#005870] focus-visible:ring-offset-2"
                    style={{
                      boxShadow: "0px 8px 18px -10px rgba(10, 110, 189, 0.7)",
                    }}
                  >
                    Send Reset Link
                  </button>
                </form>

                {currentStatus && (
                  <p
                    role="status"
                    className={`mt-3 rounded-[6px] px-3 py-2 text-[13px] leading-[18px] ${
                      currentStatus.tone === "error"
                        ? "bg-red-50 text-red-700"
                        : "bg-[#F3F6F9] text-[#14213D]"
                    }`}
                    style={FONT_IBM}
                  >
                    {currentStatus.text}
                  </p>
                )}

                <div
                  className="mt-6 flex flex-wrap items-center justify-center gap-x-[6.67px] gap-y-1 text-center"
                  style={FONT_IBM}
                >
                  <span className="text-[15px] font-normal leading-[19.5px] text-[#14213D]">
                    Remember your password?
                  </span>
                  <button
                    type="button"
                    onClick={() => switchTab("login")}
                    className="cursor-pointer text-[15px] font-semibold leading-[19.5px] text-[#005870] hover:underline"
                  >
                    Login
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Full uncropped hero showcase below the auth card on <1280px (high zoom, tablet, mobile) */}
        <div className="w-full max-w-[960px] overflow-hidden rounded-[16px] border border-[#1a4373]/60 shadow-[0_20px_50px_-20px_rgba(0,0,0,0.65)] xl:hidden">
          <Image
            src="/images/sign-in/sign-in-hero-bg.webp"
            alt="Build. Brand. Operate. Grow. — Zoiko Digital global platform"
            width={1672}
            height={941}
            sizes="(max-width: 1024px) 100vw, 960px"
            className="block h-auto w-full"
          />
        </div>
      </div>
    </section>
  );
}
