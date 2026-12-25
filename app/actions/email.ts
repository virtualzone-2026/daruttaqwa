"use server";

import { Resend } from "resend";

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]!);
}

/* ================= HELPER ================= */
function safe(val: FormDataEntryValue | null) {
  return typeof val === "string" ? val.trim() : "";
}

/* ================= ACTION ================= */
export async function kirimPendaftaran(formData: FormData) {
  try {
    /* ===== ambil & validasi data ===== */
    const data = {
      namaSantri: safe(formData.get("namaSantri")),
      tanggalLahir: safe(formData.get("tanggalLahir")),
      namaWali: safe(formData.get("namaWali")),
      alamat: safe(formData.get("alamat")),
      whatsapp: safe(formData.get("whatsapp")),
    };

    // 🔒 validasi wajib
    if (!data.namaSantri || !data.tanggalLahir || !data.namaWali || !data.whatsapp || !data.alamat) {
      return {
        success: false,
        message: "Data belum lengkap. Mohon isi semua field wajib.",
      };
    }

    const birthDate = new Date(data.tanggalLahir + "T00:00:00Z");
    if (!/^\d{4}-\d{2}-\d{2}$/.test(data.tanggalLahir) || !Number.isFinite(birthDate.getTime()) || birthDate.toISOString().slice(0, 10) !== data.tanggalLahir || birthDate > new Date() || !/^\+?[\d\s()-]{7,25}$/.test(data.whatsapp) || data.whatsapp.replace(/\D/g, "").length < 7 || data.whatsapp.replace(/\D/g, "").length > 15 || data.namaSantri.length > 120 || data.namaWali.length > 120 || data.alamat.length > 1000) {
      return { success: false, message: "Tanggal lahir, nomor WhatsApp, atau panjang data tidak valid." };
    }

    // 🔒 validasi API key
    if (!process.env.RESEND_API_KEY) {
      console.error("RESEND_API_KEY belum di-set");
      return {
        success: false,
        message: "Server belum dikonfigurasi (API Key Kosong).",
      };
    }

    /* ===== kirim email ===== */
    const resend = new Resend(process.env.RESEND_API_KEY);
    const { error: resError } = await resend.emails.send({
      // 🟢 Update: Gunakan domain yang sudah verified
      from: process.env.REGISTRATION_FROM_EMAIL || "Darut Taqwa <admin@daruttaqwabanyumas.com>",
      
      // 🟢 Update: Sekarang bebas kirim ke email admin mana pun
      to: [process.env.REGISTRATION_TO_EMAIL || "admin@daruttaqwabanyumas.com"],
      
      subject: `Pendaftaran Baru: ${data.namaSantri.replace(/[\r\n]/g, " ")}`,
      html: `
        <div style="font-family: Arial, sans-serif; color: #222; max-width: 600px; border: 1px solid #eee; padding: 20px; border-radius: 10px;">
          <h2 style="color: #1e2f65; border-bottom: 2px solid #1a9c69; padding-bottom: 10px;">
            Data Calon Santri Baru
          </h2>
          <p><strong>Nama:</strong> ${escapeHtml(data.namaSantri)}</p>
          <p><strong>Tanggal Lahir:</strong> ${escapeHtml(data.tanggalLahir)}</p>
          <p><strong>Wali:</strong> ${escapeHtml(data.namaWali)}</p>
          <p><strong>WhatsApp:</strong> ${escapeHtml(data.whatsapp)}</p>
          <p><strong>Alamat:</strong> ${escapeHtml(data.alamat)}</p>
          <hr style="margin:20px 0;" />
          <p style="font-size:12px;color:#777;">
            Otomatis dari sistem daruttaqwabanyumas.com
          </p>
        </div>
      `,
    });

    /* ===== handle response ===== */
    if (resError) {
      console.error("Resend menolak pengiriman pendaftaran:", resError.name);
      return {
        success: false,
        message: "Pendaftaran belum dapat dikirim. Silakan coba lagi nanti.",
      };
    }

    return {
      success: true,
      message: "Pendaftaran berhasil dikirim ke email admin!",
    };

  } catch {
    console.error("Kesalahan internal saat mengirim pendaftaran.");
    return {
      success: false,
      message: "Terjadi kesalahan internal server.",
    };
  }
}

// useActionState supplies the previous UI state first. Never return personal form values.
export async function kirimPendaftaranForm(
  _previousState: { success: boolean | null; message: string },
  formData: FormData,
): Promise<{ success: boolean | null; message: string }> {
  return kirimPendaftaran(formData);
}
