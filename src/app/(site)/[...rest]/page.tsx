import { notFound } from 'next/navigation';
// Eşleşmeyen tüm adresler site düzeni içindeki özel 404 sayfasına düşer.
export default function CatchAll() { notFound(); }
