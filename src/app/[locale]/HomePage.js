"use client";

import Header from "@/components/Header";
import Footer from "@/components/Footer";
import HeroSection from "@/components/HeroSection";
import PartnerSection from "@/components/PartnerSection";
import AnySizeSection from "@/components/AnySizeSection";
import WaysToSend from "@/components/WaysToSend";
import AvailableAs from "@/components/AvailableAs";
import VideoExplainer from "@/components/VideoExplainer";
import FeaturesSection from "@/components/FeaturesSection";
import CompareHubMatrixSection from "@/components/CompareHubMatrixSection";
import CommunitySection from "@/components/CommunitySection";
import HomeFAQ from "@/components/HomeFAQ";
import FinalCta from "@/components/FinalCta";
import ProSurveyPopup from "@/components/ProSurveyPopup";

/**
 * A stack of framed sheets: the product and its press first, then how it
 * works, the partners behind it and where it runs, then the reference
 * material (comparison, FAQ), then the way in.
 */
export default function HomePage() {
  return (
    <div className="flex min-h-screen w-full flex-col">
      <Header />
      <main className="flex w-full flex-1 flex-col">
        <HeroSection />
        <AnySizeSection />
        <WaysToSend />
        <PartnerSection />
        <AvailableAs />
        <VideoExplainer />
        <FeaturesSection />
        <CompareHubMatrixSection />
        <CommunitySection />
        <HomeFAQ />
        <FinalCta />
      </main>
      <Footer showHeadline={false} />
      <ProSurveyPopup />
    </div>
  );
}
