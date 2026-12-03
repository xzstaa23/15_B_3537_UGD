
class ValidationError extends Error {
    constructor(message) {
        super(message);
        this.name = "ValidationError";
    }
}

class PaymentRejectedError extends Error {
    constructor(message) {
        super(message);
        this.name = "PaymentRejectedError";
    }
}

function prosesPembayaran(npm, kelas, dataJSON, saldoDompet) {
    try {

        const data = JSON.parse(dataJSON);

        if (!data || typeof data.nominal !== "number" || data.nominal <= 0) {
            throw new ValidationError("Nominal transaksi tidak valid!");
        }

        if (data.nominal > saldoDompet) {
            throw new PaymentRejectedError(
                "Saldo dompet tidak mencukupi untuk pembayaran!"
            );
        }

        console.log(
            `[${kelas} - ${npm}] Pembayaran Rp ${data.nominal} untuk ${data.tujuan} BERHASIL! Sisa saldo: Rp ${saldoDompet - data.nominal}`
        );

    } catch (error) {

        if (error instanceof SyntaxError) {
            console.log(
                `[${kelas} - ${npm}] [SYNTAX ERROR] Format JSON transaksi rusak!`
            );

        } else if (error instanceof ValidationError) {
            console.log(
                `[${kelas} - ${npm}] [VALIDATION ERROR] ${error.message}`
            );

        } else if (error instanceof PaymentRejectedError) {
            console.log(
                `[${kelas} - ${npm}] [PAYMENT REJECTED] ${error.message}`
            );

        } else {
            console.log(
                `[${kelas} - ${npm}] [UNKNOWN ERROR] ${error.message}`
            );
        }
    }
}

const NPM = "NPM Anda";
const KELAS = "Kelas Anda";
const SALDO = 500000;

console.log("\n1. JSON rusak:");
prosesPembayaran(
    NPM, KELAS,
    '{ "tujuan": "Listrik", "nominal": ',
    SALDO
);

console.log("\n2. Nominal tidak valid:");
prosesPembayaran(
    NPM, KELAS,
    '{ "tujuan": "Internet", "nominal": "-50000" }',
    SALDO
);

console.log("\n3. Saldo kurang:");
prosesPembayaran(
    NPM, KELAS,
    '{ "tujuan": "Laptop", "nominal": 1500000 }',
    SALDO
);

console.log("\n4. Transaksi valid:");
prosesPembayaran(
    NPM, KELAS,
    '{ "tujuan": "Paket Data", "nominal": 100000 }',
    SALDO
);
