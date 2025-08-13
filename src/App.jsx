import React, { useEffect, useMemo, useRef, useState } from "react";
import QRCode from "qrcode";
import { AdBanner } from "./components/AdBanner.jsx";

export default function App() {
  // estado principal
  const [mode, setMode] = useState("url"); // url | wifi | vcard
  const [url, setUrl] = useState("");
  const [wifiSsid, setWifiSsid] = useState("");
  const [wifiPass, setWifiPass] = useState("");
  const [wifiSec, setWifiSec] = useState("WPA"); // WEP | WPA | nopass
  const [vName, setVName] = useState("");
  const [vTel, setVTel] = useState("");
  const [vEmail, setVEmail] = useState("");
  const [vOrg, setVOrg] = useState("");

  // aparência
  const [size, setSize] = useState(512);
  const [margin, setMargin] = useState(2);
  const [fg, setFg] = useState("#111111");
  const [bg, setBg] = useState("#ffffff");
  const [ecl, setEcl] = useState("M"); // L M Q H

  const canvasRef = useRef(null);
  const [svgTxt, setSvgTxt] = useState("");

  // conteúdo do QR
  const payload = useMemo(() => {
    if (mode === "url") return url.trim();
    if (mode === "wifi") {
      const T = wifiSec === "nopass" ? "nopass" : wifiSec;
      const P = wifiSec === "nopass" ? "" : `;P:${escapeWifi(wifiPass)}`;
      return `WIFI:T:${T};S:${escapeWifi(wifiSsid)}${P};;`;
    }
    return [
      "BEGIN:VCARD",
      "VERSION:3.0",
      vName ? `FN:${vName}` : "",
      vOrg ? `ORG:${vOrg}` : "",
      vTel ? `TEL;TYPE=CELL:${vTel}` : "",
      vEmail ? `EMAIL:${vEmail}` : "",
      "END:VCARD",
    ].filter(Boolean).join("\n");
  }, [mode, url, wifiSec, wifiSsid, wifiPass, vName, vTel, vEmail, vOrg]);

  // gerar Canvas + SVG
  useEffect(() => {
    const opts = {
      errorCorrectionLevel: ecl,
      margin,
      color: { dark: fg, light: bg },
      width: size,
    };
    const canvas = canvasRef.current;
    if (!canvas || !payload) return;

    QRCode.toCanvas(canvas, payload, opts, (err) => {
      if (err) console.error(err);
    });

    QRCode.toString(payload, { ...opts, type: "svg" }, (err, svg) => {
      if (!err && svg) setSvgTxt(svg);
    });
  }, [payload, size, margin, fg, bg, ecl]);

  // downloads
  const downloadPNG = () => {
    if (!canvasRef.current) return;
    const a = document.createElement("a");
    a.href = canvasRef.current.toDataURL("image/png");
    a.download = suggestName() + ".png";
    a.click();
  };
  const downloadSVG = () => {
    if (!svgTxt) return;
    const blob = new Blob([svgTxt], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = suggestName() + ".svg";
    a.click();
    URL.revokeObjectURL(url);
  };

  function suggestName() {
    if (mode === "url") return "qr-url";
    if (mode === "wifi") return `qr-wifi-${wifiSsid || "rede"}`;
    return vName ? `qr-vcard-${slug(vName)}` : "qr-vcard";
  }

  return (
    <div className="app">
      <header className="app-header">
        <h1>Gerador de QR Code</h1>
        <nav>
          <a href="#como-funciona">Como funciona</a>
          <a href="#faq">FAQ</a>
          <a href="#pro" className="btn-pro">Versão Pro</a>
        </nav>
      </header>

      {/* #1 AD — logo após o header (acima da dobra) */}
      <div className="adwrap">
        <AdBanner slot="1111111111" />
      </div>

      <main className="container">
        <section className="grid">
          <div className="col">
            <p className="lead">
              Cria QR Codes para <strong>URL</strong>, <strong>Wi-Fi</strong> e <strong>vCard</strong>. Tudo no navegador — privacidade total.
            </p>

            <div className="segmented">
              {["url","wifi","vcard"].map((m) => (
                <button
                  key={m}
                  className={`seg ${mode === m ? "active" : ""}`}
                  onClick={() => setMode(m)}
                >
                  {m === "url" ? "URL" : m === "wifi" ? "Wi-Fi" : "vCard"}
                </button>
              ))}
            </div>

            {mode === "url" && (
              <div className="card">
                <label className="field">
                  <span>Endereço (https://)</span>
                  <input
                    type="url"
                    placeholder="https://exemplo.com"
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                  />
                </label>
              </div>
            )}

            {mode === "wifi" && (
              <div className="card">
                <label className="field">
                  <span>SSID (nome da rede)</span>
                  <input value={wifiSsid} onChange={(e) => setWifiSsid(e.target.value)} />
                </label>
                <label className="field">
                  <span>Segurança</span>
                  <select value={wifiSec} onChange={(e) => setWifiSec(e.target.value)}>
                    <option>WPA</option>
                    <option>WEP</option>
                    <option value="nopass">Sem password</option>
                  </select>
                </label>
                {wifiSec !== "nopass" && (
                  <label className="field">
                    <span>Password</span>
                    <input type="password" value={wifiPass} onChange={(e) => setWifiPass(e.target.value)} />
                  </label>
                )}
              </div>
            )}

            {mode === "vcard" && (
              <div className="card">
                <label className="field">
                  <span>Nome</span>
                  <input value={vName} onChange={(e) => setVName(e.target.value)} />
                </label>
                <label className="field">
                  <span>Telefone</span>
                  <input value={vTel} onChange={(e) => setVTel(e.target.value)} />
                </label>
                <label className="field">
                  <span>Email</span>
                  <input type="email" value={vEmail} onChange={(e) => setVEmail(e.target.value)} />
                </label>
                <label className="field">
                  <span>Organização</span>
                  <input value={vOrg} onChange={(e) => setVOrg(e.target.value)} />
                </label>
              </div>
            )}

            <div className="card">
              <div className="row">
                <label className="field">
                  <span>Tamanho (px)</span>
                  <input
                    type="number"
                    min={128}
                    max={2048}
                    value={size}
                    onChange={(e) => setSize(parseInt(e.target.value || 512))}
                  />
                </label>
                <label className="field">
                  <span>Margem</span>
                  <input
                    type="number"
                    min={0}
                    max={8}
                    value={margin}
                    onChange={(e) => setMargin(parseInt(e.target.value || 2))}
                  />
                </label>
              </div>
              <div className="row">
                <label className="field">
                  <span>Cor (frente)</span>
                  <input type="color" value={fg} onChange={(e) => setFg(e.target.value)} />
                </label>
                <label className="field">
                  <span>Cor (fundo)</span>
                  <input type="color" value={bg} onChange={(e) => setBg(e.target.value)} />
                </label>
              </div>
              <label className="field">
                <span>Correção de erro</span>
                <select value={ecl} onChange={(e) => setEcl(e.target.value)}>
                  <option value="L">Baixa (L)</option>
                  <option value="M">Média (M)</option>
                  <option value="Q">Alta (Q)</option>
                  <option value="H">Máx (H)</option>
                </select>
              </label>
            </div>

            <div className="actions">
              <button className="btn primary" onClick={downloadPNG} disabled={!payload}>Descarregar PNG</button>
              <button className="btn" onClick={downloadSVG} disabled={!payload}>Descarregar SVG</button>
            </div>

            {/* #2 AD — meio do conteúdo (ótimo para CTR) */}
            <div className="adwrap">
              <AdBanner slot="2222222222" />
            </div>
          </div>

          {/* Coluna da pré-visualização */}
          <div className="col">
            <div className="preview card">
              <canvas ref={canvasRef} width={size} height={size} />
            </div>

            <div className="card">
              <h3 className="title">Dicas</h3>
              <ul className="tips">
                <li>Escolhe **H** se vais pôr um logotipo por cima do QR.</li>
                <li>SVG é ideal para impressão; PNG para redes sociais.</li>
                <li>QR de Wi-Fi: liga à rede sem escrever a password.</li>
              </ul>
            </div>
          </div>
        </section>
      </main>

      {/* #3 AD — antes do footer (novo espaço) */}
      <div className="adwrap">
        <AdBanner slot="3333333333" />
      </div>

      <footer className="footer">
        <div>© {new Date().getFullYear()} QR — Privacidade: tudo no navegador.</div>
        <div className="footer-links">
          <a href="#como-funciona">Como funciona</a>
          <a href="#faq">FAQ</a>
        </div>
      </footer>
    </div>
  );
}

/* helpers */
function escapeWifi(s) {
  return String(s || "").replace(/([;,:\\"])/g, "\\$1");
}
function slug(s) {
  return String(s || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}
