import { cn } from "@/lib/utils";
import { refractive } from "@hashintel/refractive";
import { useEffect, useState, type ComponentProps } from "react";

const BASE_CLASS =
  "hover:bg-(--glass-hover-fill)! hover:text-(--glass-hover-ink) transition-all text-ink text-sm cursor-pointer rounded-lg flex glass w-40 justify-center mx-auto p-2 px-3 items-center h-9 no-underline";

type Refraction = ComponentProps<typeof refractive.a>["refraction"];

const DEFAULT_REFRACTION: Refraction = { radius: 12, blur: 2, bezelWidth: 10 };

export function RefractiveButton({
  children,
  refraction = DEFAULT_REFRACTION,
  ...props
}: ComponentProps<"a"> & { refraction?: Refraction }) {
  // The glass effect needs the browser. Render a plain link on the server and
  // for the first client render, so hydration matches, then swap it in.
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const className = cn(BASE_CLASS, props.className);

  return mounted ? (
    <refractive.a refraction={refraction} {...props} className={className}>
      {children}
    </refractive.a>
  ) : (
    <a {...props} className={className}>
      {children}
    </a>
  );
}
