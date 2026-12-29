"use client";

import { useEffect, useState } from "react";

const words = ["Specialists", "Agents", "Advisor", "Consultant"];

export default function WordCycle() {
  const [wordIndex, setWordIndex] = useState(0);
  const [visible, setVisible] = useState(words[0]);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const current = words[wordIndex];
    const delay = deleting ? 55 : visible === current ? 1250 : 95;
    const timer = setTimeout(() => {
      if (!deleting && visible === current) setDeleting(true);
      else if (deleting && visible.length === 0) {
        setDeleting(false);
        setWordIndex((index) => (index + 1) % words.length);
      } else setVisible(deleting ? visible.slice(0, -1) : current.slice(0, visible.length + 1));
    }, delay);
    return () => clearTimeout(timer);
  }, [deleting, visible, wordIndex]);

  return <span className="word-cycle" aria-label={words[wordIndex]}><span aria-hidden="true">{visible}</span><i aria-hidden="true" /></span>;
}
