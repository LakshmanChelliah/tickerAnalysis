"use client";

import { motion } from "framer-motion";

type SourceChipProps = {
  title: string;
  url: string;
};

export function SourceChip({ title, url }: SourceChipProps) {
  let host = "";
  let favicon = "";
  try {
    const parsed = new URL(url);
    host = parsed.hostname.replace(/^www\./, "");
    favicon = `${parsed.origin}/favicon.ico`;
  } catch {
    host = url;
  }

  return (
    <motion.a
      href={url}
      target="_blank"
      rel="noreferrer noopener"
      className="source-chip"
      whileHover={{ scale: 1.02 }}
      transition={{ type: "spring", stiffness: 220, damping: 24 }}
      title={title}
    >
      <span className="chip-title">{title}</span>
      {host ? <span className="chip-publisher">{host}</span> : null}
      <div className="source-preview">
        <div className="source-preview-inner">
          {favicon ? <img src={favicon} alt="" className="source-preview-icon" loading="lazy" /> : null}
          <div className="source-preview-text">
            <span className="source-preview-host">{host}</span>
            <span className="source-preview-url">{url}</span>
          </div>
        </div>
      </div>
    </motion.a>
  );
}
