import { cn } from "@/lib/utils";
import React from "react";

const SectionTitle = ({
  title,
  subtitle,
  nomb = false,
  center = false,
}: {
  title: String;
  subtitle: string;
  nomb?: boolean;
  center?: boolean;
}) => {
  return (
    <div
      className={cn("mt-10 md:mt-20", {
        "mb-16": !nomb,
        "text-center": center,
      })}
    >
      <h2 className="text-3xl md:text-4xl leading-tight font-medium text-dcg-ink">
        {title}
      </h2>
      <p
        className={cn(
          "mt-3 max-w-xl text-base text-dcg-slate",
          center && "mx-auto",
        )}
      >
        {subtitle}
      </p>

      {/* <motion.h2
        className=" text-xl md:text-3xl font-bold  mb-6"
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.4 }}
      >
        {title}
      </motion.h2>
      <motion.p
        className="md:text-lg  max-w-3xl mx-auto"
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 0.7, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.4, delay: 0.1 }}
      >
        {subtitle}
      </motion.p> */}
    </div>
  );
};

export default SectionTitle;
