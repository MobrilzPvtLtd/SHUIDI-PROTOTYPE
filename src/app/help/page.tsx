"use client";

import React, { useState } from "react";
import { BookOpen, Printer, Search } from "lucide-react";
import { useShuidi } from "@/context/ShuidiContext";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";

const MANUAL_SECTIONS = {
  EN: [
    {
      title: "1. Infiltrometer Tube Setup & Geometry",
      body: "Drive the testing tube vertically into the soil pit you are testing at the target depth. The standard internal tube diameter is 295 mm (radius 0.1475 m). If adopting a different internal diameter, select 'Custom Diameter' on the Test Setup screen (supporting mm or inches with live conversion) so cross-sectional area (pi * r^2) updates accordingly.",
    },
    {
      title: "2. Water Temperature & Viscosity Correction (Rt)",
      body: "Measure the test water temperature inside the supply canister using a portable thermometer. Enter the temperature in degrees Celsius (1 °C to 50 °C) or switch to Fahrenheit (°F) on the Test Setup screen. SHUIDI automatically applies the temperature-viscosity correction factor: Rt = (2.2902 * 0.9842^T) / (T^0.1702).",
    },
    {
      title: "3. Dual Testing Procedure (Unsaturated vs. Saturated)",
      body: "Regional legislation requires running the test under both Unsaturated (Dry Soil) and Saturated (Wet Soil) conditions. Complete the Dry Soil test first, perform the required pre-soaking, and then execute the Saturated Soil test.",
    },
    {
      title: "4. Trench Inspection & Depth Measurements",
      body: "The technician inside the trench inspects the dug walls and measures the trench bottom depth (metres or feet from surface) and the impermeable top soil depth (metres or feet from surface). The surface operator records all these data in the Test Setup screen.",
    },
    {
      title: "5. Using the Pit 'Woah' Stopwatch",
      body: "While one technician pours water inside the field percolation pit and yells 'Woah!' upon reaching the mark, the surface operator simply taps the large green LOG STEP button. Cumulative elapsed time is recorded automatically without typing. Once the final step is recorded, an Alert Flag locks the timer and highlights the governing minimum infiltration rate (mm/h). See also Section 6 (For Further Readings).",
    },
    {
      title: "6. For Further Readings (Field Methodology Reference)",
      body: "For the complete theoretical background, trench geometry diagram (Ground Level C, Impermeable Top Soil Bottom A, Trench Bottom B), and original field percolation methodology paper, refer to the bundled La Boscarina reference paper (available offline in the production Android APK).",
    },
  ],
  IT: [
    {
      title: "1. Posizionamento dell'infiltrometro e Geometria",
      body: "Inserire l'infiltrometro verticalmente nello scavo alla quota stabilita. Il diametro interno standard del tubo è di 295 mm (raggio 0.1475 m). Se si utilizza un diametro differente, selezionare 'Diametro Personalizzato' nella schermata iniziale per ricalcolare automaticamente la sezione (pi * r^2).",
    },
    {
      title: "2. Temperatura dell'Acqua e Correzione Viscosità (Rt)",
      body: "Misurare la temperatura dell'acqua usata per l'esecuzione delle prove nella tanica con un termometro portatile. Inserire il valore in gradi Celsius (da 1 °C a 50 °C) o passare a Fahrenheit (°F) nella schermata di impostazione. SHUIDI calcola automaticamente il fattore di correzione viscosità relativo alla temperatura: Rt = (2.2902 * 0.9842^T) / (T^0.1702).",
    },
    {
      title: "3. Doppia Procedura (Suolo Insaturo e Saturo)",
      body: "La normativa vigente richiede l'esecuzione della prova sia in condizioni insature (suolo asciutto) che in condizioni sature (suolo saturo). Eseguire prima la prova su suolo asciutto, effettuare la saturazione del terreno e procedere con la prova satura.",
    },
    {
      title: "4. Utilizzo del Cronometro da Campo",
      body: "Quando l'operatore nello scavo segnala il raggiungimento del livello prefissato, l'operatore in superficie preme il grande pulsante verde REGISTRA DATO. Il tempo cumulativo viene salvato istantaneamente. Al completamento dell'ultima fase, un avviso blocca il timer ed evidenzia l'infiltrabilità minima tra tutte quelle registrate (mm/h). Vedi anche Sezione 5 (Per Ulteriori Approfondimenti).",
    },
    {
      title: "5. Per Ulteriori Approfondimenti (Riferimenti Metodologici)",
      body: "Per i dettagli completi sulla metodologia di prova sul campo, lo schema delle quote (Piano Campagna C, Fondo Strato Impermeabile A, Fondo Scavo B) e l'articolo scientifico originale di riferimento, consultare il documento tecnico La Boscarina allegato (disponibile offline nell'APK Android di produzione).",
    },
  ],
};

export default function HelpPage() {
  const { lang, setLang } = useShuidi();
  const [query, setQuery] = useState("");

  const sections = MANUAL_SECTIONS[lang].filter(
    (s) =>
      s.title.toLowerCase().includes(query.toLowerCase()) ||
      s.body.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="space-y-3">
        <div>
          <h1 className="text-2xl font-bold text-[#0F172A]">
            {lang === "EN"
              ? "SHUIDI Field Instruction Manual & Help"
              : "Manuale Operativo da Campo SHUIDI"}
          </h1>
          <p className="text-sm text-[#475569] mt-1">
            {lang === "EN"
              ? "Bilingual geotechnical procedure reference (100% available offline)."
              : "Guida procedurale geotecnica bilingue (disponibile 100% offline)."}
          </p>
        </div>

        <div className="flex items-center gap-2 no-print">
          <Button
            variant={lang === "EN" ? "primary" : "outline"}
            size="sm"
            onClick={() => setLang("EN")}
          >
            English
          </Button>
          <Button
            variant={lang === "IT" ? "primary" : "outline"}
            size="sm"
            onClick={() => setLang("IT")}
          >
            Italiano
          </Button>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => window.print()}
          >
            <Printer className="w-4 h-4" />
            <span>{lang === "EN" ? "Print / Save PDF" : "Stampa / Salva PDF"}</span>
          </Button>
        </div>
      </div>

      <div className="relative no-print">
        <Search className="w-4 h-4 text-[#475569] absolute left-3.5 top-3" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={
            lang === "EN"
              ? "Search manual topics (e.g. Rt, 295 mm, stopwatch)..."
              : "Cerca nel manuale (es. Rt, 295 mm, cronometro)..."
          }
          className="w-full pl-10 pr-4 py-2.5 bg-white border border-[#CBD5E1] rounded-lg text-sm"
        />
      </div>

      <div className="space-y-4">
        {sections.map((sec) => (
          <Card key={sec.title}>
            <CardHeader className="flex items-center gap-2 bg-[#F8FAFC]">
              <BookOpen className="w-4 h-4 text-[#0A4D94]" />
              <h2 className="text-base font-bold text-[#0F172A]">{sec.title}</h2>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-[#334155] leading-relaxed">
                {sec.body}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
