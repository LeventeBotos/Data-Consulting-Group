import Image from "next/image";
import { Button } from "@/components/ui/button";
import HeroBackgroundVideo from "@/components/HeroBackgroundVideo";
import TrackedLink from "@/components/TrackedLink";

const Hero = () => {
  return (
    <section
      className="relative h-[100svh] md:min-h-screen flex text-white flex-col items-center w-full justify-center overflow-hidden "
      aria-labelledby="home-hero-title"
      aria-describedby="home-hero-copy"
    >
      <HeroBackgroundVideo />

      {/* Static background for mobile / fallback */}
      <div className="pointer-events-none absolute inset-0 -z-20">
        <Image
          src="/bg_video_thumbnail.jpeg"
          alt=""
          fill
          priority
          sizes="100vw"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-black/85" />
      </div>
      <div className="h-full px-2 md:px-4 relative flex justify-center flex-col w-full">
        <div className="gap-10 flex flex-col items-center md:items-start">
          <h1
            id="home-hero-title"
            className="text-4xl md:text-6xl font-medium leading-tight"
          >
            Transforming ambitions into
            <br />
            AI-driven impact
          </h1>

          <p
            id="home-hero-copy"
            className="text-lg text-white/70 max-w-2xl"
          >
            We enable organisations to achieve sustained, measurable growth
            through end-to-end digital, technology, and data solutions,
            combining strategic thinking with advanced engineering to turn
            complex transformation into scalable, real-world impact.
          </p>

          <Button asChild variant="primaryOnDark" className="self-start" size="lg">
            <TrackedLink
              href="/projects"
              event="cta_click"
              eventParams={{
                label: "Digital, Technology & Data",
                href: "/projects",
                location: "home_hero",
              }}
            >
              Digital, Technology & Data
            </TrackedLink>
          </Button>
        </div>
      </div>
    </section>
  );
};

export default Hero;
