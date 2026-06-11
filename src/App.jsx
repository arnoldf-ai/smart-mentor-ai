import React, { useState } from 'react';

// Data dummy jurusan & mata kuliah
const jurusanData = {
  akuntansi: ['Akuntansi Dasar', 'Audit', 'Manajemen Keuangan'],
  kesehatan: ['Anatomi', 'Fisiologi', 'Keperawatan Dasar'],
  teknik: ['Kalkulus', 'Fisika Dasar', 'Pemrograman'],
};

function App() {
  const [jurusan, setJurusan] = useState(null);
  const [matkul, setMatkul] = useState(null);
  const [chatInput, setChatInput] = useState('');
  const [chatHistory, setChatHistory] = useState([]);
  const [materiTersimpan, setMateriTersimpan] = useState([]);
  const [mode, setMode] = useState('belajar'); // belajar | ujian | bimbingan

  // Ganti dengan API Key kamu
  const GEMINI_API_KEY = "API_KEY_KAMU_DISINI";
  const GEMINI_URL = "https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=" + GEMINI_API_KEY;

  const handleKirim = async () => {
    if (!chatInput.trim()) return;

    const userMsg = { role: 'user', content: chatInput };
    setChatHistory((prev) => [...prev, userMsg]);
    setChatInput('');

    setChatHistory((prev) => [...prev, { role: 'ai', content: '⏳ Sedang berpikir...' }]);

    try {
      const response = await fetch(GEMINI_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                { text: `Kamu adalah AI Dosen Pintar untuk mata kuliah ${matkul || 'umum'}. 
                        Jawab dengan jelas, ramah, dan edukatif. 
                        Pertanyaan: ${chatInput}` }
              ]
            }
          ]
        })
      });

      const data = await response.json();
      let aiResponse = data?.candidates?.[0]?.content?.parts?.[0]?.text || 
                       'Maaf, saya tidak bisa menjawab saat ini.';

      setChatHistory((prev) => prev.slice(0, -1));
      setChatHistory((prev) => [...prev, { role: 'ai', content: aiResponse }]);

    } catch (error) {
      console.error('Error:', error);
      setChatHistory((prev) => prev.slice(0, -1));
      setChatHistory((prev) => [...prev, { role: 'ai', content: '❌ Terjadi error. Cek API Key atau koneksi internet.' }]);
    }
  };

  const handleSimpanMateri = () => {
    const materiBaru = {
      id: Date.now(),
      judul: `Materi ${matkul} - ${new Date().toLocaleDateString()}`,
      konten: chatHistory.map(msg => msg.content).join('\n'),
      bentuk: 'ringkasan',
    };
    setMateriTersimpan((prev) => [...prev, materiBaru]);
    alert('Materi tersimpan!');
  };

  const pilihJurusan = (j) => {
    setJurusan(j);
    setMatkul(null);
    setChatHistory([]);
    setMateriTersimpan([]);
  };

  const pilihMatkul = (m) => {
    setMatkul(m);
    setChatHistory([
      { role: 'ai', content: `Halo! Saya siap membantu kamu belajar ${m}. \nApa yang ingin kamu pelajari hari ini?` }
    ]);
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <h1 className="text-3xl font-bold text-blue-600 mb-6">🧠 Smart Mentor AI</h1>

      {!jurusan ? (
        <div>
          <h2 className="text-xl font-semibold mb-3">Pilih Jurusan Kamu:</h2>
          <div className="flex gap-3 flex-wrap">
            {Object.keys(jurusanData).map((j) => (
              <button
                key={j}
                onClick={() => pilihJurusan(j)}
                className="bg-blue-500 text-white px-6 py-2 rounded-lg hover:bg-blue-600 capitalize"
              >
                {j}
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div>
          {!matkul ? (
            <div>
              <button onClick={() => setJurusan(null)} className="text-gray-500 underline mb-3">
                ← Ganti jurusan
              </button>
              <h2 className="text-xl font-semibold mb-3">Pilih Mata Kuliah ({jurusan}):</h2>
              <div className="flex gap-3 flex-wrap">
                {jurusanData[jurusan].map((m) => (
                  <button
                    key={m}
                    onClick={() => pilihMatkul(m)}
                    className="bg-green-500 text-white px-6 py-2 rounded-lg hover:bg-green-600"
                  >
                    {m}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 bg-white p-4 rounded-xl shadow">
                <div className="flex justify-between items-center mb-4">
                  <h2 className="text-lg font-bold">{matkul}</h2>
                  <div className="flex gap-2">
                    <button
                      onClick={() => setMode('belajar')}
                      className={`px-3 py-1 rounded ${mode === 'belajar' ? 'bg-blue-500 text-white' : 'bg-gray-200'}`}
                    >
                      Belajar
                    </button>
                    <button
                      onClick={() => setMode('bimbingan')}
                      className={`px-3 py-1 rounded ${mode === 'bimbingan' ? 'bg-blue-500 text-white' : 'bg-gray-200'}`}
                    >
                      Bimbingan
                    </button>
                    <button
                      onClick={() => setMode('ujian')}
                      className={`px-3 py-1 rounded ${mode === 'ujian' ? 'bg-blue-500 text-white' : 'bg-gray-200'}`}
                    >
                      Ujian
                    </button>
                  </div>
                </div>

                <div className="h-64 overflow-y-auto border p-3 rounded bg-gray-50 mb-3">
                  {chatHistory.map((msg, i) => (
                    <div key={i} className={`mb-2 ${msg.role === 'user' ? 'text-right' : 'text-left'}`}>
                      <span className={`inline-block px-3 py-2 rounded-lg max-w-[80%] ${msg.role === 'user' ? 'bg-blue-100' : 'bg-gray-200'}`}>
                        {msg.content}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="flex gap-2">
                  <input
                    type="text"
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleKirim()}
                    placeholder="Tanya AI (contoh: Jelaskan neraca saldo)"
                    className="flex-1 border p-2 rounded"
                  />
                  <button onClick={handleKirim} className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600">
                    Kirim
                  </button>
                  <button onClick={handleSimpanMateri} className="bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600">
                    💾 Simpan
                  </button>
                </div>

                <div className="mt-3 flex gap-2 flex-wrap">
                  <button className="text-sm bg-purple-100 px-3 py-1 rounded" onClick={() => setChatHistory(prev => [...prev, { role: 'ai', content: '📇 (Simulasi) Materi diubah menjadi kartu kuis:\nQ: Apa itu neraca?\nA: Laporan keuangan...' }])}>
                    Kartu Kuis
                  </button>
                  <button className="text-sm bg-orange-100 px-3 py-1 rounded" onClick={() => setChatHistory(prev => [...prev, { role: 'ai', content: '📝 (Simulasi) Ringkasan pendek:\nNeraca = laporan posisi keuangan. Terdiri dari aset, liabilitas, ekuitas.' }])}>
                    Ringkasan
                  </button>
                  <button className="text-sm bg-teal-100 px-3 py-1 rounded" onClick={() => setChatHistory(prev => [...prev, { role: 'ai', content: '📊 (Simulasi) Peta konsep:\nNeraca → Aset (Kas, Piutang) & Liabilitas (Utang) & Ekuitas (Modal)' }])}>
                    Peta Konsep
                  </button>
                </div>
              </div>

              <div className="bg-white p-4 rounded-xl shadow">
                <h3 className="font-bold mb-3">📚 Materi Tersimpan</h3>
                {materiTersimpan.length === 0 ? (
                  <p className="text-gray-400 text-sm">Belum ada materi.</p>
                ) : (
                  <ul className="space-y-2">
                    {materiTersimpan.map((m) => (
                      <li key={m.id} className="border-b pb-2">
                        <p className="font-medium text-sm">{m.judul}</p>
                        <p className="text-xs text-gray-500">Bentuk: {m.bentuk}</p>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default App;