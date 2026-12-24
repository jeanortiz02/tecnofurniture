import { Geist_Mono, Jost, Manrope } from "next/font/google";

const manrope = Manrope({ variable: "--font-manrope", subsets: ["latin"] });
const jost = Jost({ variable: "--font-jost", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

/** Clases que definen las variables de fuente en <html>. */
export const fontVariables = `${manrope.variable} ${jost.variable} ${geistMono.variable}`;
