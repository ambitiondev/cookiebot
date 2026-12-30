"use client";

import { useEffect, useState } from "react";

const TRACKER_URL = "https://tracker.test";

/** Adds a script in the same way as next/script and tag managers do */
export function InjectedTracker({ name }: { name: string }) {
  useEffect(() => {
    if (document.querySelector(`[data-name="${name}"]`)) return;

    const script = document.createElement("script");
    script.dataset.name = name;
    script.src = `${TRACKER_URL}/${name}.js`;
    document.body.append(script);
  }, [name]);

  return null;
}

export const HeadTrackers = () => (
  <>
    {/* Comes right after Cookiebot, which adds a style as well */}
    <style>{"body { font-family: sans-serif }"}</style>
    <script src={`${TRACKER_URL}/head.js`} />
    <script src={`${TRACKER_URL}/unknown.js`} />
    {/* The widget of another website, which is made with Next.js */}
    <script src={`${TRACKER_URL}/_next/static/widget.js`} />
    <script dangerouslySetInnerHTML={{ __html: '__track("head-inline")' }} />
  </>
);

export const BodyTrackers = () => (
  <>
    <script defer src={`${TRACKER_URL}/body.js`} />
    <InjectedTracker name="injected" />
  </>
);

export const HomePage = () => (
  <>
    <h1>Home</h1>
    <Counter />
    <script
      type="text/plain"
      data-cookieconsent="marketing"
      src={`${TRACKER_URL}/marked.js`}
    />
    <div>
      <p>Before</p>
      <script
        type="text/plain"
        data-cookieconsent="marketing"
        dangerouslySetInnerHTML={{ __html: '__track("marked-inline")' }}
      />
      <p>After</p>
    </div>
    <script
      type="text/plain"
      data-cookieconsent="statistics"
      src={`${TRACKER_URL}/statistics.js`}
    />
    <script
      type="text/plain"
      data-cookieconsent="marketing"
      dangerouslySetInnerHTML={{
        __html: '__track("removes-itself"); document.currentScript.remove()',
      }}
    />
    <iframe title="Video" src={`${TRACKER_URL}/video.html`} />
    {/* Not found by Cookiebot */}
    <iframe title="Map" src={`${TRACKER_URL}/unknown.html`} />
    <img alt="Photo" src={`${TRACKER_URL}/unknown.png`} />
    <video aria-label="Film">
      <source src={`${TRACKER_URL}/unknown.mp4`} />
    </video>
  </>
);

const VIDEOS = [1, 2];

/** Two times the same video, and a marked one that React replaces */
export function VideosPage() {
  const [video, setVideo] = useState(1);

  return (
    <>
      <h1>Videos</h1>
      <button onClick={() => setVideo(video + 1)}>Next video</button>
      {VIDEOS.map((key) => (
        <iframe key={key} title="Twice" src={`${TRACKER_URL}/twice${video}.html`} />
      ))}
      <iframe
        key={`marked${video}`}
        title="Marked"
        data-cookieconsent="marketing"
        data-cookieblock-src={`${TRACKER_URL}/marked.html`}
      />
    </>
  );
}

export const AboutPage = () => (
  <>
    <h1>About</h1>
    <InjectedTracker name="about" />
    <script
      type="text/plain"
      data-cookieconsent="marketing"
      src={`${TRACKER_URL}/about-marked.js`}
    />
  </>
);

function Counter() {
  const [count, setCount] = useState(0);

  return (
    <button data-testid="count" onClick={() => setCount(count + 1)}>
      {count}
    </button>
  );
}
