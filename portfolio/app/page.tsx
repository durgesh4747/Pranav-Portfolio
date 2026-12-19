import NavigationBar from "@/components/custom/NavigationBar";
import HeroSection from "@/components/custom/HeroSection";
import ServicesSection from "@/components/custom/ServiceSection";
import AboutSection from "@/components/custom/AboutSection";
import WorkSection from "@/components/custom/WorkSection";
import ContactSection from "@/components/custom/ContactSection";
import { client } from "@/sanity/lib/client";

export interface Project {
  _id: string;
  title: string;
  category: string;
  videoUrl: string;
  duration: string;
  directVideo?: string;
  manualThumb?: string;
  isCategoryCover?: boolean;
}
const query = `*[_type == "work"] | order(_createdAt desc){
  _id,
  title,
  category,
  duration,
  "videoUrl": link,
  "directVideo": customVideo.asset->url,
  "manualThumb": manualThumb.asset->url,
  isCategoryCover
}`;

export const revalidate = 60; // every minute
export default async function Home() {
  const projects: [Project] = await client.fetch(query);
  return (
    <main className="flex flex-col bg-[#151238] overflow-hidden italic">
      <NavigationBar />
      <HeroSection />
      <WorkSection projects={projects} />
      <ServicesSection />
      <AboutSection />
      <ContactSection />
    </main>
  );
}
