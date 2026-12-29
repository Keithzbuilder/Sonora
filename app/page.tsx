import { CinemaSection } from "@/components/landing/cinema-section";
import { ColorsSection } from "@/components/landing/colors-section";
import { DensitySection } from "@/components/landing/density-section";
import { DownloadSection } from "@/components/landing/download-section";
import { LooksSection } from "@/components/landing/looks-section";
import { LyricsSection } from "@/components/landing/lyrics-section";
import { RamSection } from "@/components/landing/ram-section";
import { SideNav } from "@/components/landing/side-nav";
import { TopBar } from "@/components/landing/top-bar";

export default function Home() {
  return (
    <>
      <h1 className="sr-only">Sonora — All your music. 7 MB of RAM.</h1>
      <TopBar />
      <SideNav />
      <main>
        <RamSection />
        <ColorsSection />
        <LyricsSection />
        <CinemaSection />
        <LooksSection />
        <DensitySection />
        <DownloadSection />
      </main>
    </>
  );
}
