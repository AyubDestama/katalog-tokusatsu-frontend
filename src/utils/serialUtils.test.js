import { describe, expect, it } from "vitest";
import {
  filterSerial,
  hitungEpisodePerSerial,
  hitungRingkasan,
  validasiFormSerial,
} from "./serialUtils.js";

const sampelSerial = [
  {
    id: 1,
    judul: "Kamen Rider Kuuga",
    tahun: 2000,
    genre: "Kamen Rider",
    jumlahEpisode: 49,
    status: "Tamat",
    sinopsis: "Yusuke Godai melawan suku Grongi.",
  },
  {
    id: 2,
    judul: "Kaizoku Sentai Gokaiger",
    tahun: 2011,
    genre: "Super Sentai",
    jumlahEpisode: 51,
    status: "Tamat",
    sinopsis: "Bajak laut luar angkasa mencari harta karun terbesar.",
  },
  {
    id: 3,
    judul: "Ultraman Arc",
    tahun: 2024,
    genre: "Ultraman",
    jumlahEpisode: 25,
    status: "Tayang",
    sinopsis: "Yuma Hize melindungi kota dengan kekuatan imajinasi.",
  },
];

describe("filterSerial", () => {
  it("menyaring berdasarkan kata kunci tanpa peka huruf besar/kecil dan mengabaikan spasi (happy path)", () => {
    // Arrange
    const opsi = { kataKunci: "  GRONGI ", genre: "Semua", status: "Semua" };

    // Act
    const hasil = filterSerial(sampelSerial, opsi);

    // Assert
    expect(hasil).toHaveLength(1);
    expect(hasil[0].judul).toBe("Kamen Rider Kuuga");
  });

  it("menyaring kombinasi genre dan status secara tepat", () => {
    // Arrange
    const opsi = { kataKunci: "", genre: "Ultraman", status: "Tayang" };

    // Act
    const hasil = filterSerial(sampelSerial, opsi);

    // Assert
    expect(hasil).toHaveLength(1);
    expect(hasil[0].id).toBe(3);
  });

  it("mengembalikan array kosong jika input bukan array (edge case / invalid)", () => {
    // Arrange
    const inputTidakValid = null;

    // Act
    const hasil = filterSerial(inputTidakValid, { kataKunci: "kuuga" });

    // Assert
    expect(hasil).toEqual([]);
  });

  it("tidak mengubah (mutate) array input dan mengabaikan item rusak", () => {
    // Arrange
    const input = [...sampelSerial, null, { id: 99, judul: null, genre: "Ultraman", status: "Tayang" }];
    const panjangAwal = input.length;

    // Act
    const hasil = filterSerial(input, { kataKunci: "kuuga" });

    // Assert
    expect(input).toHaveLength(panjangAwal);
    expect(hasil).not.toBe(input);
    expect(hasil).toHaveLength(1);
  });
});

describe("hitungRingkasan", () => {
  it("menghitung total serial, tamat, tayang, dan total episode dengan benar (happy path)", () => {
    // Arrange
    const daftar = sampelSerial;

    // Act
    const ringkasan = hitungRingkasan(daftar);

    // Assert
    expect(ringkasan).toEqual({
      total: 3,
      totalTamat: 2,
      totalTayang: 1,
      totalEpisode: 125,
    });
  });

  it("mengembalikan semua nilai 0 untuk array kosong atau input tidak valid (edge case)", () => {
    // Arrange
    const kosong = [];
    const tidakValid = "bukan-array";

    // Act
    const hasilKosong = hitungRingkasan(kosong);
    const hasilTidakValid = hitungRingkasan(tidakValid);

    // Assert
    expect(hasilKosong).toEqual({
      total: 0,
      totalTamat: 0,
      totalTayang: 0,
      totalEpisode: 0,
    });
    expect(hasilTidakValid).toEqual({
      total: 0,
      totalTamat: 0,
      totalTayang: 0,
      totalEpisode: 0,
    });
  });

  it("mengabaikan jumlah episode negatif atau NaN tanpa menghasilkan NaN", () => {
    // Arrange
    const daftar = [
      { id: 1, status: "Tamat", jumlahEpisode: 50 },
      { id: 2, status: "Tayang", jumlahEpisode: -10 },
      { id: 3, status: "Tamat", jumlahEpisode: "abc" },
      { id: 4, status: "Tayang", jumlahEpisode: 12.9 },
    ];

    // Act
    const ringkasan = hitungRingkasan(daftar);

    // Assert
    expect(ringkasan).toEqual({
      total: 4,
      totalTamat: 2,
      totalTayang: 2,
      totalEpisode: 62,
    });
    expect(Number.isNaN(ringkasan.totalEpisode)).toBe(false);
  });
});

describe("validasiFormSerial", () => {
  it("menerima form lengkap yang valid dan merapikan spasi (happy path)", () => {
    // Arrange
    const form = {
      judul: "  Kamen Rider W  ",
      tahun: "2009",
      genre: "Kamen Rider",
      jumlahEpisode: "49",
      status: "Tamat",
      sinopsis: "  Detektif dua dalam satu di kota Fuuto.  ",
    };

    // Act
    const hasil = validasiFormSerial(form);

    // Assert
    expect(hasil.valid).toBe(true);
    expect(hasil.errors).toEqual({});
    expect(hasil.dataBersih).toEqual({
      judul: "Kamen Rider W",
      tahun: 2009,
      genre: "Kamen Rider",
      jumlahEpisode: 49,
      status: "Tamat",
      sinopsis: "Detektif dua dalam satu di kota Fuuto.",
    });
  });

  it("menolak judul kosong, tahun di luar batas, dan episode nol atau negatif (invalid input)", () => {
    // Arrange
    const form = {
      judul: "   ",
      tahun: 1800,
      genre: "Anime",
      jumlahEpisode: 0,
      status: "Batal",
      sinopsis: "",
    };

    // Act
    const hasil = validasiFormSerial(form);

    // Assert
    expect(hasil.valid).toBe(false);
    expect(hasil.dataBersih).toBeNull();
    expect(hasil.errors.judul).toBeDefined();
    expect(hasil.errors.tahun).toBeDefined();
    expect(hasil.errors.genre).toBeDefined();
    expect(hasil.errors.jumlahEpisode).toBeDefined();
    expect(hasil.errors.status).toBeDefined();
  });

  it("menangani input null/undefined tanpa melempar error (edge case)", () => {
    // Arrange
    const form = undefined;

    // Act
    const hasil = validasiFormSerial(form);

    // Assert
    expect(hasil.valid).toBe(false);
    expect(hasil.dataBersih).toBeNull();
    expect(Object.keys(hasil.errors).length).toBeGreaterThanOrEqual(4);
  });

  it("menolak sinopsis melebihi batas 2000 karakter", () => {
    // Arrange
    const form = {
      judul: "Ultraman Tiga",
      tahun: 1996,
      genre: "Ultraman",
      jumlahEpisode: 52,
      status: "Tamat",
      sinopsis: "a".repeat(2001),
    };

    // Act
    const hasil = validasiFormSerial(form);

    // Assert
    expect(hasil.valid).toBe(false);
    expect(hasil.errors.sinopsis).toBeDefined();
    expect(hasil.dataBersih).toBeNull();
  });
});

describe("hitungEpisodePerSerial", () => {
  it("memisahkan jumlah episode untuk setiap serial secara terpisah", () => {
    const hasil = hitungEpisodePerSerial(sampelSerial);

    expect(hasil).toEqual([
      {
        id: 1,
        judul: "Kamen Rider Kuuga",
        genre: "Kamen Rider",
        status: "Tamat",
        jumlahEpisode: 49,
      },
      {
        id: 2,
        judul: "Kaizoku Sentai Gokaiger",
        genre: "Super Sentai",
        status: "Tamat",
        jumlahEpisode: 51,
      },
      {
        id: 3,
        judul: "Ultraman Arc",
        genre: "Ultraman",
        status: "Tayang",
        jumlahEpisode: 25,
      },
    ]);
  });

  it("menormalisasi jumlah episode invalid menjadi 0 dan menangani non-array", () => {
    expect(hitungEpisodePerSerial(null)).toEqual([]);
    expect(
      hitungEpisodePerSerial([
        { id: 10, judul: "  Test  ", genre: "Ultraman", status: "Tamat", jumlahEpisode: -3 },
        null,
      ]),
    ).toEqual([
      {
        id: 10,
        judul: "Test",
        genre: "Ultraman",
        status: "Tamat",
        jumlahEpisode: 0,
      },
    ]);
  });
});
