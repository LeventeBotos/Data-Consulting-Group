"use client";

import type { PointerEvent } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import styles from "./GradientButton.module.css";

/** Main button of a solution page. Its colours come from solutionTheme(). */
export default function GradientButton({ href, children }: { href: string; children: string }) {
  const setPoint = (event: PointerEvent<HTMLAnchorElement>, x: string, y: string) => {
    const button = event.currentTarget;
    const box = button.getBoundingClientRect();
    button.style.setProperty(x, `${event.clientX - box.left}px`);
    button.style.setProperty(y, `${event.clientY - box.top}px`);
  };
  const moveLight = (event: PointerEvent<HTMLAnchorElement>) => setPoint(event, "--x", "--y");
  const moveFill = (event: PointerEvent<HTMLAnchorElement>) =>
    setPoint(event, "--from-x", "--from-y");

  return (
    <Link
      href={href}
      className={styles.button}
      onPointerEnter={(event) => {
        moveFill(event);
        moveLight(event);
      }}
      onPointerMove={moveLight}
      onPointerLeave={moveFill}
    >
      <span aria-hidden className={styles.fill} />
      <span aria-hidden className={styles.light} />
      {children}
      <span aria-hidden className={styles.arrows}>
        <ArrowRight />
        <ArrowRight />
      </span>
    </Link>
  );
}
