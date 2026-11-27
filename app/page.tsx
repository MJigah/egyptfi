"use client";

import { useState } from "react";
import { LandingNav } from "@/components/landing/landing-nav";
import { Hero } from "@/components/landing/hero";
import { HowItWorks } from "@/components/landing/how-it-works";
import { Treasury } from "@/components/landing/treasury";
import { WhyEgyptfi } from "@/components/landing/why-egyptfi";
import { Audience } from "@/components/landing/audience";
import { About } from "@/components/landing/about";
import { LandingFooter } from "@/components/landing/landing-footer";
import { SignupModal } from "@/components/signup-modal";
import { LoginModal } from "@/components/signin-modal";

export default function HomePage() {
  const [showSignupModal, setShowSignupModal] = useState(false);
  const [showLoginModal, setShowLoginModal] = useState(false);

  const handleGetStarted = () => setShowSignupModal(true);
  const handleLogin = () => setShowLoginModal(true);

  const scrollToSection = (sectionId: string) => {
    document.getElementById(sectionId)?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Nav sits over the hero, so the coins can drop in behind it */}
      <div className="relative bg-background">
        <Hero onGetStarted={handleGetStarted} />
        <div className="absolute inset-x-0 top-0 z-20 md:pt-[30px]">
          <LandingNav
            onGetStarted={handleGetStarted}
            onLogin={handleLogin}
            onScrollToSection={scrollToSection}
          />
        </div>
      </div>

      <main>
        <HowItWorks />
        <Treasury onGetStarted={handleGetStarted} />
        <WhyEgyptfi />
        <Audience />
        <About onGetStarted={handleGetStarted} />
      </main>

      <LandingFooter onScrollToSection={scrollToSection} />

      <SignupModal
        isOpen={showSignupModal}
        onClose={() => setShowSignupModal(false)}
      />
      <LoginModal
        isOpen={showLoginModal}
        onClose={() => setShowLoginModal(false)}
        onSwitchToSignup={() => {
          setShowLoginModal(false);
          setShowSignupModal(true);
        }}
      />
    </div>
  );
}
