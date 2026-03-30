"use client";

import Image from "next/image";
import darkLogo from "@/public/relay_dark.png";
import lightLogo from "@/public/relay_light.png";

export function RelayLogoSidebar() {
  return (
    <div className="flex items-center gap-3">
      <Image
        src={darkLogo}
        alt="Relay"
        className="h-8 w-auto hidden dark:block"
        priority
      />
      <Image
        src={lightLogo}
        alt="Relay"
        className="h-8 w-auto block dark:hidden"
        priority
      />
    </div>
  );
}

export function RelayLogoAuth() {
  return (
    <div className="flex justify-center mb-6">
      <Image
        src={darkLogo}
        alt="Relay"
        className="h-10 w-auto hidden dark:block"
      />
      <Image
        src={lightLogo}
        alt="Relay"
        className="h-10 w-auto block dark:hidden"
      />
    </div>
  );
}
