"use client";

import { useActionState, useRef, useState } from "react";
import { kirimPendaftaran, kirimPendaftaranForm } from "@/app/actions/email";

export default function FormDaftar() {
  // Render a native POST server action, even when the client handler has not hydrated.
  const [fallback, formAction, fallbackPending] = useActionState(
    kirimPendaftaranForm,
    { success: null, message: "" },
    "/pendaftaran",
  );
  const [loading, setLoading] = useState(false);
  const inFlight = useRef(false);
  const [status, setStatus] = useState<{
    type: "success" | "error" | null;
    msg: string;
  } | null>(null);
  const visibleStatus = status ?? {
    type: fallback.success === null ? null : fallback.success ? "success" : "error",
    msg: fallback.message,
  };
  const pending = loading || fallbackPending;

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (inFlight.current || fallbackPending) return;
    inFlight.current = true;
    const form = e.currentTarget;
    setLoading(true);
    setStatus({ type: null, msg: "" });

    try {
      const formData = new FormData(form);

      const result = await kirimPendaftaran(formData);

      // 🔒 guard biar gak crash
      if (!result || typeof result !== "object") {
        throw new Error("Response tidak valid dari server");
      }

      if (result.success) {
        setStatus({ type: "success", msg: result.message || "Berhasil dikirim!" });
        form.reset();
      } else {
        setStatus({ type: "error", msg: result.message || "Gagal mengirim" });
      }

    } catch {
      console.error("Pendaftaran tidak dapat dikirim dari browser.");

      setStatus({
        type: "error",
        msg: "Terjadi kesalahan. Silakan coba lagi.",
      });
    } finally {
      inFlight.current = false;
      setLoading(false);
    }
  }

  return (
    <div style={{ maxWidth: "600px", margin: "0 auto", padding: "30px", backgroundColor: "#f9f9f9", borderRadius: "12px", boxShadow: "0 4px 15px rgba(0,0,0,0.05)" }}>
      <h2 style={{ color: "#1e2f65", marginBottom: "20px", textAlign: "center" }}>
        Formulir Pendaftaran
      </h2>

      <form action={formAction} onSubmit={handleSubmit} aria-busy={pending} style={{ display: "flex", flexDirection: "column", gap: "15px" }}>
        
        <div>
          <label htmlFor="namaSantri" style={labelStyle}>Nama Lengkap Santri</label>
          <input id="namaSantri" name="namaSantri" maxLength={120} required placeholder="Masukkan nama lengkap" style={inputStyle} />
        </div>

        <div>
          <label htmlFor="tanggalLahir" style={labelStyle}>Tanggal Lahir</label>
          <input id="tanggalLahir" name="tanggalLahir" type="date" required style={inputStyle} />
        </div>

        <div>
          <label htmlFor="namaWali" style={labelStyle}>Nama Wali Santri</label>
          <input id="namaWali" name="namaWali" maxLength={120} required placeholder="Nama ayah / ibu / wali" style={inputStyle} />
        </div>

        <div>
          <label htmlFor="whatsapp" style={labelStyle}>Nomor WhatsApp</label>
          <input id="whatsapp" name="whatsapp" maxLength={25} type="tel" required placeholder="Contoh: 08123456789" style={inputStyle} />
        </div>

        <div>
          <label htmlFor="alamat" style={labelStyle}>Alamat Lengkap</label>
          <textarea id="alamat" name="alamat" maxLength={1000} rows={4} required placeholder="Dusun, RT/RW, Desa..." style={inputStyle} />
        </div>

        <button
          type="submit"
          disabled={pending}
          style={{
            backgroundColor: pending ? "#ccc" : "#1e2f65",
            color: "#fff",
            padding: "12px",
            borderRadius: "6px",
            border: "none",
            fontWeight: "bold",
            cursor: pending ? "not-allowed" : "pointer",
          }}
        >
          {pending ? "Sedang Mengirim..." : "Kirim Pendaftaran"}
        </button>

        {visibleStatus.msg && (
          <p role={visibleStatus.type === "error" ? "alert" : "status"}
            style={{
              textAlign: "center",
              padding: "10px",
              borderRadius: "6px",
              fontSize: "14px",
              backgroundColor: visibleStatus.type === "success" ? "#d4edda" : "#f8d7da",
              color: visibleStatus.type === "success" ? "#155724" : "#721c24",
            }}
          >
            {visibleStatus.msg}
          </p>
        )}
      </form>
    </div>
  );
}

/* ===== style helper ===== */
const labelStyle = {
  display: "block",
  marginBottom: "5px",
  fontWeight: "bold",
  fontSize: "14px",
};

const inputStyle = {
  width: "100%",
  padding: "10px",
  borderRadius: "6px",
  border: "1px solid #ddd",
  fontSize: "15px",
  outline: "none",
};