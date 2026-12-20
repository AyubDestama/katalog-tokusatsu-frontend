# Katalog Tokusatsu Backend

REST API untuk mengelola data serial tokusatsu menggunakan NestJS, PostgreSQL, dan Prisma ORM.

## Teknologi yang Digunakan

- **NestJS** – Framework untuk membangun REST API.
- **PostgreSQL** – Database relasional untuk menyimpan data serial.
- **Prisma ORM** – Menghubungkan aplikasi dengan database.
- **Node.js** – Runtime JavaScript.

## Fitur

Aplikasi ini memiliki fitur CRUD (Create, Read, Update, Delete) untuk mengelola data serial tokusatsu.

- Menambahkan data serial.
- Menampilkan seluruh data serial.
- Menampilkan detail serial berdasarkan ID.
- Memperbarui data serial.
- Menghapus data serial.

## Struktur Data

Model `Serial` memiliki atribut berikut:

| Atribut | Tipe Data | Keterangan |
|---|---|---|
| id | Int | Primary key, auto increment |
| judul | String | Judul serial |
| tahun | Int | Tahun rilis |
| genre | String | Genre serial |
| jumlahEpisode | Int | Jumlah episode |
| status | String | Status serial, default Tamat |
| sinopsis | String? | Sinopsis (opsional) |
| createdAt | DateTime | Waktu data dibuat |
| updatedAt | DateTime | Waktu data diperbarui |

## Konfigurasi Database

Database yang digunakan adalah PostgreSQL dengan nama:

`tokuflix_db`

Atur koneksi database melalui file `.env`:

```env
DATABASE_URL="postgresql://USER:PASSWORD@localhost:5432/tokuflix_db?schema=public"
```

Sesuaikan `USER` dan `PASSWORD` dengan konfigurasi PostgreSQL di komputer masing-masing.

## Cara Instalasi dan Menjalankan Project

### 1. Clone Repository

```bash
git clone URL_REPOSITORY
```

Masuk ke folder backend:

```bash
cd katalog-tokusatsu-backend
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Konfigurasi Environment

Buat file `.env` di folder utama project dan masukkan konfigurasi database PostgreSQL.

### 4. Jalankan Migrasi Prisma

```bash
npx prisma migrate dev
```

### 5. Generate Prisma Client

```bash
npx prisma generate
```

### 6. Jalankan Backend

```bash
npm run start:dev
```

Server berjalan pada:

`http://localhost:3000`

## Dokumentasi REST API

Base URL:

`http://localhost:3000`

| Method | Endpoint | Fungsi |
|---|---|---|
| POST | `/serial` | Menambahkan serial |
| GET | `/serial` | Menampilkan semua serial |
| GET | `/serial/:id` | Menampilkan serial berdasarkan ID |
| PATCH | `/serial/:id` | Memperbarui serial |
| DELETE | `/serial/:id` | Menghapus serial |

### Contoh Request POST

Endpoint:

`POST /serial`

Body JSON:

```json
{
  "judul": "Kamen Rider Kuuga",
  "tahun": 2000,
  "genre": "Action",
  "jumlahEpisode": 49,
  "status": "Tamat",
  "sinopsis": "Kisah seorang pemuda yang mendapatkan kekuatan Kuuga."
}
```

### Contoh Request PATCH

Endpoint:

`PATCH /serial/1`

Body JSON:

```json
{
  "judul": "Kamen Rider Kuuga Updated",
  "genre": "Action, Tokusatsu"
}
```

### Contoh Request GET

Endpoint:

`GET /serial`

Untuk menampilkan seluruh data serial yang tersimpan di database.

### Contoh Request DELETE

Endpoint:

`DELETE /serial/1`

Untuk menghapus data serial berdasarkan ID.

## Pengujian API

Pengujian REST API dilakukan menggunakan Postman dengan menguji endpoint Create, Read, Update, dan Delete.

Database PostgreSQL juga diperiksa melalui pgAdmin 4 untuk memastikan data berhasil disimpan dan perubahan data tercatat di database.

Pengujian persistensi dilakukan dengan menjalankan ulang server, kemudian memeriksa kembali data melalui endpoint GET.

## Database

Database menggunakan PostgreSQL dengan tabel `serial` yang dibuat melalui migrasi Prisma.

Model database didefinisikan pada:

`prisma/schema.prisma`

## Penutup

Project ini dibuat sebagai implementasi REST API dengan integrasi PostgreSQL dan Prisma ORM. Melalui project ini, setiap operasi pengelolaan data serial tokusatsu dilakukan secara terstruktur dan tersimpan secara persisten di database.