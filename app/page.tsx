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
import { StackLayer } from "@/components/landing/stack-layer";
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
      <main>
        {/* Scroll stack: the hero and each "How it works" panel stick, the next slides over. */}
        <div className="relative">
          {/* Nav sits over the hero, so the stickers can drop in behind it */}
          <StackLayer className="relative bg-background motion-safe:md:sticky motion-safe:md:top-[min(0px,calc(100svh-640px))]">
            <Hero onGetStarted={handleGetStarted} />
            <div className="absolute inset-x-0 top-0 z-20 md:pt-[30px]">
              <LandingNav
                onGetStarted={handleGetStarted}
                onLogin={handleLogin}
                onScrollToSection={scrollToSection}
              />
            </div>
          </StackLayer>
          <HowItWorks />
        </div>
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
