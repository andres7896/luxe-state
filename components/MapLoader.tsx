"use client";

import dynamic from "next/dynamic";

const PropertyMap = dynamic(() => import("./PropertyMap"), {
  ssr: false,
  loading: () => <div className="w-full aspect-[4/3] bg-slate-100 animate-pulse rounded-lg" />
});

interface MapLoaderProps {
  lat: number;
  lng: number;
  title: string;
}

export default function MapLoader({ lat, lng, title }: MapLoaderProps) {
  return <PropertyMap lat={lat} lng={lng} title={title} />;
}
