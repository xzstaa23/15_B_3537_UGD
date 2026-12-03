
// STUDI KASUS 2: Pemrosesan API Asinkron,
// Re-throw Exception, dan Resource Cleanup

class ServerTimeoutError extends Error {
    constructor(message) {
        super(message);
        this.name = "ServerTimeoutError";
    }
}

function kirimNilaiKePusat(npm, kelas, dataNilai, statusServer) {
    return new Promise((resolve, reject) => {
        setTimeout(() => {
            if (statusServer === "OK") {
                resolve({
                    pesan: "Sinkronisasi nilai sukses",
                    mahasiswa: npm,
                    kelas: kelas,
                    data: dataNilai
                });
            } else if (statusServer === "TIMEOUT") {
                reject(
                    new ServerTimeoutError(
                        "Server pusat tidak merespons (Timeout)!"
                    )
                );
            } else {
                reject(
                    new Error("Koneksi database pusat terputus!")
                );
            }
        }, 500);
    });
}

async function eksekusiSinkronisasi(
    npm, kelas, dataNilai, statusServer
) {
    try {
        const hasil = await kirimNilaiKePusat(
            npm, kelas, dataNilai, statusServer
        );

        console.log(
            `[Kelas ${kelas} - ${npm}] ${JSON.stringify(hasil)}`
        );

    } catch (error) {
        if (error instanceof ServerTimeoutError) {
            console.log(
                `[Kelas ${kelas} - ${npm}] [PERINGATAN LOKAL] ` +
                error.message +
                " (Silakan coba lagi nanti)"
            );
        } else {
            console.log(
                `[Kelas ${kelas} - ${npm}] [CRITICAL LOG] ` +
                "Error diteruskan ke Global Handler..."
            );

            throw error;
        }

    } finally {
        console.log(
            `[Kelas ${kelas} - ${npm}] [FINALLY] ` +
            "Menutup sesi koneksi database & membersihkan cache..."
        );
    }
}

async function main() {
    const NPM = "3537";
    const KELAS = "B";

    console.log("=== PENGUJIAN SINKRONISASI NILAI ===");

    console.log("\n1. Skenario TIMEOUT:");

    await eksekusiSinkronisasi(
        NPM,
        KELAS,
        { matkul: "PBO", nilai: "A" },
        "TIMEOUT"
    );

    console.log("\n2. Skenario DB_DOWN:");

    try {
        await eksekusiSinkronisasi(
            NPM,
            KELAS,
            { matkul: "PBO", nilai: "A" },
            "DB_DOWN"
        );
    } catch (error) {
        console.log(
            `[Kelas ${KELAS} - ${NPM}] [GLOBAL ERROR] ` +
            "Menangkap fatal error: " + error.message
        );
    }

    console.log("\n3. Skenario OK:");

    await eksekusiSinkronisasi(
        NPM,
        KELAS,
        { matkul: "PBO", nilai: "A" },
        "OK"
    );
}

main().catch((error) => {
    console.error("Unhandled error:", error);
});
