import React, { useState, useEffect, useRef } from "react";
import {
  Upload,
  FileText,
  CheckCircle,
  ArrowRight,
  Loader2,
  Clock,
  CheckSquare,
  Square,
  Send,
  Trash2,
  FolderOpen,
  PenTool,
  Cloud,
  Search,
  MessageCircle,
  RotateCcw,
  Package,
  Plus,
  X,
} from "lucide-react";
import SignatureCanvas from "react-signature-canvas";
import { PDFDocument, rgb, StandardFonts } from "pdf-lib";

// --- FIREBASE ---
import { initializeApp } from "firebase/app";
import {
  getFirestore,
  collection,
  addDoc,
  onSnapshot,
  query,
  orderBy,
  updateDoc,
  doc,
  deleteDoc,
  deleteField,
} from "firebase/firestore";
import {
  getStorage,
  ref,
  uploadBytes,
  getDownloadURL,
  getBytes,
  deleteObject,
} from "firebase/storage";

// ==========================================
// 🔴 CONFIGURACIÓN DE FIREBASE
// ==========================================
const firebaseConfig = {
  apiKey: "AIzaSyCdFkE9Z39Op9m-dBrHdFqZxmXeVmeeaSI",
  authDomain: "team-cnc-935e3.firebaseapp.com",
  projectId: "team-cnc-935e3",
  storageBucket: "team-cnc-935e3.firebasestorage.app",
  messagingSenderId: "813692490343",
  appId: "1:813692490343:web:e0136ef99321e0c8287ac2",
  measurementId: "G-FG084JFETJ",
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const storage = getStorage(app);

// ==========================================
// 🔴 LOGO CABINET DOOR USA (SVG NATIVO)
// ==========================================
const CabinetLogo = ({ className = "h-12" }) => (
  <svg
    viewBox="0 0 320 80"
    className={className}
    xmlns="http://www.w3.org/2000/svg"
  >
    <rect x="10" y="10" width="45" height="60" fill="#5b1c16" />
    <rect
      x="15"
      y="15"
      width="35"
      height="50"
      fill="none"
      stroke="#ffffff"
      strokeWidth="2"
    />
    <rect
      x="20"
      y="20"
      width="25"
      height="40"
      fill="none"
      stroke="#ffffff"
      strokeWidth="1"
    />
    <text
      x="65"
      y="42"
      fontFamily="Arial, sans-serif"
      fontWeight="900"
      fontSize="36"
      fill="#5b1c16"
      letterSpacing="-1"
    >
      CABINET
    </text>
    <text
      x="67"
      y="70"
      fontFamily="Arial, sans-serif"
      fontWeight="400"
      fontSize="26"
      fill="#5b1c16"
      letterSpacing="1"
    >
      DOOR USA
    </text>
  </svg>
);

// ==========================================
// 📧 CORREOS FIJOS Y WEBHOOK
// ==========================================
const DEFAULT_EMAILS =
  "customerservice@cabinetdoorsusa.com,order@cabinetdoorsusa.com,production2@cabinetdoorsusa.com";
const WEBHOOK_URL =
  "https://hook.us2.make.com/hi3tlm8wotmensicbff1f25an9448m79";

// ==========================================
// 🏢 LISTA DE CLIENTES EXACTA
// ==========================================
const INITIAL_CLIENTS = [
  "CRS - DALLAS",
  "CRS - HOUSTON",
  "AXIS",
  "CRS SAN ANTONIO",
  "CABINET EDGE",
  "RENCON",
];

// ==========================================
// 🔵 COMPONENTE: TARJETA DE FIRMA
// ==========================================
const SignCard = ({ item, processSignature, handleDelete }) => {
  const sigCanvas = useRef(null);
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState("");

  const handleComplete = async () => {
    if (sigCanvas.current.isEmpty()) {
      alert(
        "Atención: Por favor dibuje la firma en el recuadro antes de finalizar."
      );
      return;
    }
    setLoading(true);
    const signatureDataUrl = sigCanvas.current
      .getTrimmedCanvas()
      .toDataURL("image/png");
    await processSignature(item, signatureDataUrl, email);
    setLoading(false);
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 flex flex-col lg:flex-row mb-6 shadow-lg overflow-hidden group relative">
      <button
        onClick={() => handleDelete(item)}
        className="absolute top-4 right-4 bg-white text-red-500 hover:bg-red-500 hover:text-white p-2.5 rounded-xl border border-red-100 shadow-sm transition-all z-20 flex items-center gap-2"
        title="Eliminar Orden (Manager/Admin)"
      >
        <Trash2 size={18} />
        <span className="text-xs font-bold hidden lg:block uppercase tracking-wider">
          Borrar
        </span>
      </button>

      <div className="w-full lg:w-1/2 p-6 border-b lg:border-b-0 lg:border-r border-slate-200 bg-[#f8fafc] relative">
        <div className="mb-6 pr-24">
          <p className="font-black text-3xl text-slate-800 tracking-tight mb-1">
            ORDER <span className="text-blue-600">{item.soNumber}</span>
          </p>
          <p className="font-bold text-sm text-slate-500 uppercase tracking-widest flex items-center gap-2">
            <FileText size={16} /> {item.customerName}
          </p>
          {item.packagingType && (
            <p className="text-xs font-bold text-indigo-700 bg-indigo-50 py-1.5 px-3 rounded-lg border border-indigo-100 inline-flex items-center gap-1.5 mt-3 shadow-sm">
              📦 {item.packagingType}
            </p>
          )}
        </div>
        <div className="rounded-xl overflow-hidden border border-slate-200 shadow-inner bg-white">
          <iframe
            src={`${item.url}#toolbar=0`}
            className="w-full h-[360px]"
            title="PDF Viewer"
          />
        </div>
      </div>

      <div className="w-full lg:w-1/2 p-6 flex flex-col bg-white">
        {/* BOTÓN COMPLETE ARRIBA */}
        <button
          onClick={handleComplete}
          disabled={loading}
          className="w-full bg-slate-900 text-white hover:bg-blue-600 font-black text-lg tracking-widest py-4 rounded-xl shadow-lg hover:shadow-blue-500/30 transition-all flex justify-center items-center gap-3 disabled:opacity-50 active:scale-95 mb-6"
        >
          {loading ? (
            <>
              <Loader2 className="animate-spin" /> PROCESANDO...
            </>
          ) : (
            <>
              <Send size={24} /> COMPLETE
            </>
          )}
        </button>

        <div className="flex-1 flex flex-col justify-between">
          <div>
            <label className="font-black text-slate-700 uppercase tracking-wider text-sm mb-3 block">
              Firme en el recuadro:
            </label>
            <div className="border-2 border-dashed border-slate-300 rounded-xl bg-slate-50 h-56 relative mb-3 overflow-hidden group-hover:border-blue-300 transition-colors">
              <div className="absolute inset-0 pointer-events-none flex items-end pb-8 px-6 z-0 opacity-50">
                <div className="w-full border-b-2 border-slate-300 flex items-end">
                  <span className="text-slate-400 text-2xl font-black mb-1 mr-2">
                    X
                  </span>
                </div>
              </div>
              <SignatureCanvas
                ref={sigCanvas}
                penColor="#0f172a"
                backgroundColor="transparent"
                canvasProps={{
                  className: "w-full h-full cursor-crosshair relative z-10",
                }}
              />
            </div>
            <div className="flex justify-end mb-6">
              <button
                onClick={() => sigCanvas.current.clear()}
                className="text-xs font-bold text-red-500 hover:text-red-700 bg-red-50 px-3 py-1.5 rounded-lg transition-colors"
              >
                LIMPIAR RECUADRO
              </button>
            </div>

            <label className="font-bold text-slate-500 text-xs uppercase tracking-widest mb-2 block">
              Email Adicional del Cliente (Opcional):
            </label>
            <input
              type="email"
              placeholder="cliente@correo.com"
              className="w-full border border-slate-300 rounded-xl p-3.5 mb-2 text-sm font-medium outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <p className="text-[10px] font-bold text-emerald-600 uppercase tracking-wider bg-emerald-50 p-2 rounded-lg inline-block border border-emerald-100 mt-2">
              ✓ Envío silencioso a Correos de la Empresa.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

// ==========================================
// 🟢 APLICACIÓN PRINCIPAL
// ==========================================
const App = () => {
  const [activeTab, setActiveTab] = useState("PENDING");
  const [deliveries, setDeliveries] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [loadingText, setLoadingText] = useState("");
  const [selectedPending, setSelectedPending] = useState([]);
  const [selectedSigned, setSelectedSigned] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [reportDate, setReportDate] = useState(
    new Date().toISOString().split("T")[0]
  );

  // ESTADOS DEL MODAL DE AGRUPACIÓN
  const [clientList, setClientList] = useState(INITIAL_CLIENTS);
  const [isGroupModalOpen, setIsGroupModalOpen] = useState(false);
  const [groupPackaging, setGroupPackaging] = useState("Packing Boxes");
  const [groupClient, setGroupClient] = useState(INITIAL_CLIENTS[0]);

  // 🔴 1. ROBOT CAZADOR DE BOTONES (Elimina el Open Sandbox si aparece retrasado)
  useEffect(() => {
    const killer = setInterval(() => {
      // Ocultar botones o enlaces con el texto "Open Sandbox"
      const links = document.querySelectorAll("a, button, div");
      links.forEach((el) => {
        if (el.textContent && el.textContent.trim() === "Open Sandbox") {
          el.style.display = "none";
        }
      });
      // Ocultar Divs flotantes que CodeSandbox inyecta con z-index alto
      const floatingDivs = document.querySelectorAll(
        'div[style*="z-index: 2147483647"], div[style*="z-index: 9999999"]'
      );
      floatingDivs.forEach((el) => {
        el.style.display = "none";
      });
    }, 1000);
    return () => clearInterval(killer);
  }, []);

  useEffect(() => {
    const tailwindId = "tailwind-script-injected";
    if (!document.getElementById(tailwindId)) {
      const script = document.createElement("script");
      script.id = tailwindId;
      script.src = "https://cdn.tailwindcss.com";
      document.head.appendChild(script);
    }
  }, []);

  useEffect(() => {
    const loadPdfJs = async () => {
      if (!window.pdfjsLib) {
        const script = document.createElement("script");
        script.src =
          "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/2.16.105/pdf.min.js";
        script.onload = () => {
          window.pdfjsLib.GlobalWorkerOptions.workerSrc =
            "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/2.16.105/pdf.worker.min.js";
        };
        document.head.appendChild(script);
      }
    };
    loadPdfJs();
  }, []);

  useEffect(() => {
    const q = query(
      collection(db, "deliveries_app2"),
      orderBy("createdAt", "desc")
    );
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const docs = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
      setDeliveries(docs);
    });
    return () => unsubscribe();
  }, []);

  // Robot Auto-Eliminación (60 días)
  useEffect(() => {
    const autoCleanUpOldFiles = async () => {
      const now = new Date();
      const sixtyDaysInMs = 60 * 24 * 60 * 60 * 1000;
      for (const item of deliveries) {
        if (item.status === "SIGNED") {
          const fileDate = item.signedAtISO
            ? new Date(item.signedAtISO)
            : new Date(item.createdAt);
          if (now - fileDate > sixtyDaysInMs) {
            try {
              await deleteDoc(doc(db, "deliveries_app2", item.id));
              if (item.storagePath)
                await deleteObject(ref(storage, item.storagePath)).catch(
                  () => {}
                );
              if (item.signedStoragePath)
                await deleteObject(ref(storage, item.signedStoragePath)).catch(
                  () => {}
                );
            } catch (err) {}
          }
        }
      }
    };
    if (deliveries.length > 0) autoCleanUpOldFiles();
  }, [deliveries.length]);

  const handleDelete = async (item) => {
    const confirmar = window.confirm(
      `[ACCION RESTRINGIDA]\n\n¿Estás seguro de que deseas ELIMINAR la orden ${item.soNumber} por completo?`
    );
    if (!confirmar) return;

    const pin = window.prompt("Ingrese la CLAVE DE SEGURIDAD para eliminar:");
    if (pin !== "1234") {
      alert("❌ Clave incorrecta. Eliminación cancelada.");
      return;
    }

    try {
      await deleteDoc(doc(db, "deliveries_app2", item.id));
      if (item.storagePath)
        await deleteObject(ref(storage, item.storagePath)).catch(() => {});
      if (item.signedStoragePath)
        await deleteObject(ref(storage, item.signedStoragePath)).catch(
          () => {}
        );
    } catch (error) {
      alert(`Error al eliminar: ${error.message}`);
    }
  };

  const handleRevertToSign = async (item) => {
    const confirmar = window.confirm(
      `¿Desea devolver la orden ${item.soNumber} a la pestaña "TO SIGN"? Se borrará la firma actual.`
    );
    if (!confirmar) return;

    const pin = window.prompt(
      "Ingrese la CLAVE DE SEGURIDAD (1234) para revertir:"
    );
    if (pin !== "1234") {
      alert("❌ Clave incorrecta. Movimiento cancelado.");
      return;
    }

    setUploading(true);
    setLoadingText("Revirtiendo orden...");
    try {
      if (item.signedStoragePath) {
        await deleteObject(ref(storage, item.signedStoragePath)).catch(
          () => {}
        );
      }
      await updateDoc(doc(db, "deliveries_app2", item.id), {
        status: "TO_SIGN",
        signedUrl: deleteField(),
        signedStoragePath: deleteField(),
        signedAt: deleteField(),
        signedAtISO: deleteField(),
        sharedViaWhatsapp: deleteField(),
        clientEmail: deleteField(),
      });
      alert(`Orden ${item.soNumber} devuelta a TO SIGN.`);
    } catch (error) {
      alert(`Error al revertir: ${error.message}`);
    }
    setUploading(false);
    setLoadingText("");
  };

  const handleBulkDelete = async () => {
    if (selectedPending.length === 0) return;
    const confirmar = window.confirm(
      `[PELIGRO]\n\n¿Desea ELIMINAR PERMANENTEMENTE las ${selectedPending.length} órdenes seleccionadas?`
    );
    if (!confirmar) return;

    const pin = window.prompt("Ingrese la CLAVE DE SEGURIDAD para eliminar:");
    if (pin !== "1234") {
      alert("❌ Clave incorrecta. Eliminación cancelada.");
      return;
    }

    setUploading(true);
    setLoadingText("Eliminando archivos...");
    try {
      for (const id of selectedPending) {
        const item = deliveries.find((d) => d.id === id);
        if (item) {
          await deleteDoc(doc(db, "deliveries_app2", item.id));
          if (item.storagePath)
            await deleteObject(ref(storage, item.storagePath)).catch(() => {});
        }
      }
      setSelectedPending([]);
    } catch (error) {
      alert("Error al eliminar.");
    }
    setUploading(false);
    setLoadingText("");
  };

  const handleFileUpload = async (e) => {
    const files = Array.from(e.target.files);
    if (files.length === 0) return;
    setUploading(true);
    setActiveTab("PENDING");

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      if (file.type !== "application/pdf") continue;

      let soNumber = "Desconocido";
      let customerName = "Cliente no detectado";

      try {
        setLoadingText(`Reconociendo Order y Customer... (${file.name})`);
        let pdfjsLib = window.pdfjsLib;

        if (pdfjsLib) {
          const arrayBuffer = await file.arrayBuffer();
          const uint8Array = new Uint8Array(arrayBuffer);
          const pdf = await pdfjsLib.getDocument({ data: uint8Array }).promise;
          const page = await pdf.getPage(1);
          const textContent = await page.getTextContent();
          const fullText = textContent.items.map((item) => item.str).join(" ");

          const matchSO = fullText.match(/SO\s*(\d{4,6})/i);
          if (matchSO) soNumber = `SO${matchSO[1]}`;

          const matchCustomer = fullText.match(/Bill\s*to:\s*([^0-9]+)/i);
          if (matchCustomer && matchCustomer[1])
            customerName = matchCustomer[1].trim();
        }
      } catch (err) {}

      const isDuplicate = deliveries.some((d) => d.soNumber === soNumber);
      if (isDuplicate && soNumber !== "Desconocido") {
        alert(
          `⚠️ DUPLICADO DETECTADO:\nLa orden ${soNumber} ya está en el sistema. No se volverá a cargar.`
        );
        continue;
      }

      const fileNameCloud = `SO_${soNumber}_${Date.now()}.pdf`;
      const storagePath = `inbox_app2/${fileNameCloud}`;

      try {
        setLoadingText(`Guardando ORDER: ${soNumber}...`);
        const storageRef = ref(storage, storagePath);
        await uploadBytes(storageRef, file);
        const url = await getDownloadURL(storageRef);

        await addDoc(collection(db, "deliveries_app2"), {
          name: soNumber,
          customerName: customerName,
          originalName: file.name,
          soNumber: soNumber,
          url: url,
          storagePath: storagePath,
          status: "PENDING",
          createdAt: new Date().toISOString(),
        });
      } catch (firebaseErr) {
        alert(`Error al subir a Firebase.`);
      }
    }
    setUploading(false);
    setLoadingText("");
    e.target.value = null;
  };

  const toggleCheck = (id) =>
    setSelectedPending((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  const toggleCheckSigned = (id) =>
    setSelectedSigned((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );

  const handleBulkMove = async () => {
    if (selectedPending.length === 0) return;
    const confirmar = window.confirm(
      `¿Desea mover estas ${selectedPending.length} órdenes a SO TO SIGN?`
    );
    if (!confirmar) return;

    setUploading(true);
    setLoadingText("Moviendo órdenes...");
    try {
      for (const id of selectedPending) {
        const docRef = doc(db, "deliveries_app2", id);
        await updateDoc(docRef, { status: "TO_SIGN" });
      }
      setSelectedPending([]);
      setActiveTab("TO_SIGN");
    } catch (error) {
      alert("Error al mover.");
    }
    setUploading(false);
    setLoadingText("");
  };

  const handleAddNewClient = () => {
    const newName = window.prompt("Ingrese el nombre del nuevo cliente:");
    if (newName && newName.trim() !== "") {
      const upper = newName.trim().toUpperCase();
      if (!clientList.includes(upper)) {
        setClientList([...clientList, upper]);
      }
      setGroupClient(upper);
    }
  };

  const handleConfirmGroup = async () => {
    setUploading(true);
    setLoadingText("Agrupando órdenes...");
    try {
      const batchId = `BATCH-${Date.now()}`;
      for (const id of selectedPending) {
        const docRef = doc(db, "deliveries_app2", id);
        await updateDoc(docRef, {
          customerName: groupClient,
          packagingType: groupPackaging,
          batchId: batchId,
          status: "TO_SIGN",
        });
      }
      setSelectedPending([]);
      setIsGroupModalOpen(false);
      setActiveTab("TO_SIGN");
    } catch (error) {
      alert("Error al agrupar: " + error.message);
    }
    setUploading(false);
    setLoadingText("");
  };

  const processSignature = async (item, signatureDataUrl, clientEmail) => {
    try {
      let existingPdfBytes;
      try {
        if (item.storagePath)
          existingPdfBytes = await getBytes(ref(storage, item.storagePath));
        else
          existingPdfBytes = await fetch(
            "https://api.allorigins.win/raw?url=" + encodeURIComponent(item.url)
          ).then((res) => res.arrayBuffer());
      } catch (err) {
        throw new Error(`No se pudo descargar el PDF.`);
      }

      const pdfDoc = await PDFDocument.load(existingPdfBytes);
      const signatureImageBytes = await fetch(signatureDataUrl).then((res) =>
        res.arrayBuffer()
      );
      const signatureImage = await pdfDoc.embedPng(signatureImageBytes);
      const sigDims = signatureImage.scale(0.4);

      const now = new Date();
      const dateString = now.toLocaleString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
      });
      const font = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

      const pages = pdfDoc.getPages();
      pages.forEach((page) => {
        const { width } = page.getSize();
        page.drawImage(signatureImage, {
          x: width - sigDims.width - 50,
          y: 80,
          width: sigDims.width,
          height: sigDims.height,
        });
        page.drawText(`Signed on: ${dateString}`, {
          x: width - 250,
          y: 60,
          size: 10,
          font: font,
          color: rgb(0, 0, 0),
        });
      });

      const pdfBytes = await pdfDoc.save();
      const blob = new Blob([pdfBytes], { type: "application/pdf" });
      const signedStoragePath = `signed_app2/SIGNED_${
        item.soNumber
      }_${Date.now()}.pdf`;
      const signedRef = ref(storage, signedStoragePath);

      await uploadBytes(signedRef, blob);
      const signedUrl = await getDownloadURL(signedRef);

      const docRef = doc(db, "deliveries_app2", item.id);
      await updateDoc(docRef, {
        status: "SIGNED",
        signedUrl: signedUrl,
        signedStoragePath: signedStoragePath,
        signedAt: dateString,
        signedAtISO: now.toISOString(),
        clientEmail: clientEmail,
        sharedViaWhatsapp: false,
      });

      setLoadingText("Notificando por Email...");
      const payload = {
        order: item.soNumber,
        customer: item.customerName,
        date: dateString,
        pdfLink: signedUrl,
        companyEmails: DEFAULT_EMAILS,
        clientEmail: clientEmail || "No proporcionado",
      };
      try {
        await fetch(WEBHOOK_URL, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
      } catch (webhookError) {}

      alert(`¡Éxito! La orden ${item.soNumber} ha sido firmada.`);
    } catch (error) {
      console.error(error);
      alert(`DETALLE DEL ERROR:\n\n${error.message}`);
    }
  };

  const filteredDeliveries = deliveries.filter(
    (d) =>
      (d.soNumber &&
        d.soNumber.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (d.customerName &&
        d.customerName.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const listPending = filteredDeliveries.filter((d) => d.status === "PENDING");

  const listToSignFlat = filteredDeliveries.filter(
    (d) => d.status === "TO_SIGN"
  );
  const groupedToSign = listToSignFlat.reduce((acc, item) => {
    const groupKey = item.batchId
      ? `${item.customerName}_${item.batchId}`
      : `SINGLE_${item.id}`;
    if (!acc[groupKey]) acc[groupKey] = [];
    acc[groupKey].push(item);
    return acc;
  }, {});

  const listSigned = filteredDeliveries
    .filter((d) => d.status === "SIGNED")
    .sort(
      (a, b) => new Date(b.signedAtISO || 0) - new Date(a.signedAtISO || 0)
    );

  const handleSelectUnshared = () => {
    const unshared = listSigned.filter((order) => {
      if (!order.signedAtISO || order.sharedViaWhatsapp) return false;
      const dateObj = new Date(order.signedAtISO);
      const year = dateObj.getFullYear();
      const month = String(dateObj.getMonth() + 1).padStart(2, "0");
      const day = String(dateObj.getDate()).padStart(2, "0");
      return `${year}-${month}-${day}` === reportDate;
    });

    if (unshared.length === 0) {
      alert("No hay órdenes pendientes por compartir en esta fecha.");
      return;
    }
    setSelectedSigned(unshared.map((o) => o.id));
  };

  const generateWhatsappReport = async (e) => {
    e.preventDefault();

    let ordersToSend = [];

    if (selectedSigned.length > 0) {
      ordersToSend = listSigned.filter((o) => selectedSigned.includes(o.id));
    } else {
      const ordersOfDate = listSigned.filter((order) => {
        if (!order.signedAtISO) return false;
        const dateObj = new Date(order.signedAtISO);
        const year = dateObj.getFullYear();
        const month = String(dateObj.getMonth() + 1).padStart(2, "0");
        const day = String(dateObj.getDate()).padStart(2, "0");
        return `${year}-${month}-${day}` === reportDate;
      });

      ordersToSend = ordersOfDate.filter((order) => !order.sharedViaWhatsapp);

      if (ordersToSend.length === 0) {
        alert(
          `❌ All orders for this date have already been shared.\n\nPlease select the checkboxes manually if you want to resend them.`
        );
        return;
      }
    }

    setUploading(true);
    setLoadingText("Preparando archivos individuales...");

    try {
      const filesArray = [];
      const soNumberList = [];

      for (const o of ordersToSend) {
        try {
          let existingPdfBytes;
          if (o.signedStoragePath) {
            existingPdfBytes = await getBytes(
              ref(storage, o.signedStoragePath)
            );
          } else {
            const proxyUrl =
              "https://api.allorigins.win/raw?url=" +
              encodeURIComponent(o.signedUrl);
            const resProxy = await fetch(proxyUrl);
            existingPdfBytes = await resProxy.arrayBuffer();
          }

          const blob = new Blob([existingPdfBytes], {
            type: "application/pdf",
          });
          const file = new File([blob], `${o.soNumber}.pdf`, {
            type: "application/pdf",
          });
          filesArray.push(file);
          soNumberList.push(o.soNumber);

          await updateDoc(doc(db, "deliveries_app2", o.id), {
            sharedViaWhatsapp: true,
          });
        } catch (err) {
          console.error(`Error descargando PDF de orden ${o.soNumber}:`, err);
        }
      }

      const soNumbersString = soNumberList.join(", ");
      const rawText = `🚚 *DELIVERY REPORT ORDERS: ${soNumbersString}* 🚚\n------------------------------------------------------\nTotal Deliveries: ${ordersToSend.length}`;

      if (navigator.canShare && navigator.canShare({ files: filesArray })) {
        try {
          await navigator.clipboard.writeText(rawText);
        } catch (e) {}

        setUploading(false);
        await navigator.share({
          files: filesArray,
        });

        alert(
          "✅ Archivos enviados a WhatsApp.\n\n📝 Se ha copiado el Encabezado (Delivery Report) a tu portapapeles. Solo entra a WhatsApp y dale a PEGAR."
        );
        setSelectedSigned([]);
      } else {
        setUploading(false);
        alert(
          "💻 En PC, se descargarán los archivos individualmente. Por favor, arrástralos al chat de WhatsApp Web."
        );

        filesArray.forEach((file, idx) => {
          setTimeout(() => {
            const url = URL.createObjectURL(file);
            const a = document.createElement("a");
            a.href = url;
            a.download = file.name;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
          }, idx * 800);
        });

        const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(
          rawText
        )}`;
        const linkWa = document.createElement("a");
        linkWa.href = whatsappUrl;
        linkWa.target = "_blank";
        linkWa.rel = "noopener noreferrer";
        document.body.appendChild(linkWa);
        linkWa.click();
        document.body.removeChild(linkWa);

        setSelectedSigned([]);
      }
    } catch (error) {
      setUploading(false);
      console.error(error);
      alert("Hubo un error al generar el reporte.");
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-800">
      <style>{`
        /* 🔴 2. ESCUDO CSS EXTREMO PARA OCULTAR EL BOTÓN OPEN SANDBOX */
        button[title="Open Sandbox"],
        [data-testid="open-sandbox-button"],
        #csb-open-sandbox,
        .codesandbox-links,
        a[href*="codesandbox.io/s/"],
        div[style*="z-index: 2147483647"],
        div[style*="z-index: 9999999"] { 
          display: none !important; 
          opacity: 0 !important; 
          visibility: hidden !important; 
          pointer-events: none !important; 
          height: 0 !important;
          width: 0 !important;
        }
        body { overscroll-behavior: none; }
      `}</style>

      {/* 🔴 MODAL DE AGRUPACIÓN (EMPAQUE) */}
      {isGroupModalOpen && (
        <div className="fixed inset-0 bg-slate-900/80 z-[150] flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl p-6 w-full max-w-md animate-in zoom-in-95">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-black text-slate-800 flex items-center gap-2">
                <Package className="text-indigo-600" /> Agrupar Lote (
                {selectedPending.length})
              </h3>
              <button
                onClick={() => setIsGroupModalOpen(false)}
                className="text-slate-400 hover:text-red-500 transition-colors"
              >
                <X size={24} />
              </button>
            </div>

            <div className="space-y-4 mb-6">
              <div>
                <label className="text-xs font-bold text-slate-500 uppercase tracking-widest block mb-1">
                  Tipo de Empaque
                </label>
                <select
                  className="w-full p-3 border-2 border-slate-200 rounded-xl font-bold text-slate-700 focus:border-indigo-500 outline-none transition-colors"
                  value={groupPackaging}
                  onChange={(e) => setGroupPackaging(e.target.value)}
                >
                  <option value="Packing Boxes">📦 Packing Boxes</option>
                  <option value="Pallet">📦 Pallet</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-500 uppercase tracking-widest block mb-1">
                  Cliente Asignado
                </label>
                <div className="flex gap-2">
                  <select
                    className="flex-1 p-3 border-2 border-slate-200 rounded-xl font-bold text-slate-700 focus:border-indigo-500 outline-none transition-colors"
                    value={groupClient}
                    onChange={(e) => setGroupClient(e.target.value)}
                  >
                    {clientList.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                  <button
                    onClick={handleAddNewClient}
                    className="bg-indigo-100 hover:bg-indigo-600 text-indigo-700 hover:text-white p-3 rounded-xl transition-colors shadow-sm font-black flex items-center justify-center"
                  >
                    <Plus size={20} />
                  </button>
                </div>
              </div>
            </div>

            <button
              onClick={handleConfirmGroup}
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-black text-lg tracking-widest py-4 rounded-xl shadow-lg transition-all active:scale-95 flex justify-center items-center gap-2"
            >
              AGRUPAR Y MOVER A TO SIGN
            </button>
          </div>
        </div>
      )}

      {uploading && (
        <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-sm z-[100] flex flex-col items-center justify-center text-white">
          <Loader2 className="animate-spin mb-4 text-blue-400" size={64} />
          <h2 className="text-2xl font-black tracking-widest uppercase mb-2">
            Procesando
          </h2>
          <p className="text-slate-300 font-medium">{loadingText}</p>
        </div>
      )}

      {/* NAVBAR */}
      <nav className="bg-white border-b border-slate-200 sticky top-0 z-50 shadow-sm">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row justify-between items-center py-4 lg:py-0 lg:h-20 gap-4">
            <div className="flex justify-between items-center w-full lg:w-auto">
              <div className="flex items-center gap-3 shrink-0">
                <div className="hidden sm:block">
                  <CabinetLogo className="h-10" />
                </div>
                <div className="block sm:hidden bg-emerald-600 text-white p-2 rounded-xl">
                  <FolderOpen size={20} />
                </div>
              </div>

              <div className="block lg:hidden relative ml-4 w-full max-w-[200px]">
                <Search
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                  size={16}
                />
                <input
                  type="text"
                  placeholder="Buscar..."
                  className="w-full pl-9 pr-3 py-2 bg-slate-100 rounded-lg text-sm outline-none focus:ring-2 focus:ring-emerald-500"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>

            <div className="flex items-center space-x-1 sm:space-x-3 overflow-x-auto hide-scrollbar w-full lg:w-auto justify-start lg:justify-end">
              <div className="hidden lg:block relative mr-4">
                <Search
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                  size={16}
                />
                <input
                  type="text"
                  placeholder="Buscar SO o Cliente..."
                  className="w-64 pl-9 pr-4 py-2.5 bg-slate-100 border border-slate-200 rounded-xl text-sm outline-none focus:bg-white focus:ring-2 focus:ring-emerald-500 transition-all shadow-inner"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>

              <button
                onClick={() => setActiveTab("PENDING")}
                className={`relative px-4 py-2 rounded-xl text-sm font-black uppercase tracking-wider transition-all ${
                  activeTab === "PENDING"
                    ? "text-blue-600 bg-blue-50"
                    : "text-slate-500 hover:bg-slate-100"
                }`}
              >
                PENDING
                {listPending.length > 0 && (
                  <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] px-1.5 py-0.5 rounded-full shadow-sm">
                    {listPending.length}
                  </span>
                )}
              </button>

              <button
                onClick={() => setActiveTab("TO_SIGN")}
                className={`relative px-4 py-2 rounded-xl text-sm font-black uppercase tracking-wider transition-all ${
                  activeTab === "TO_SIGN"
                    ? "text-orange-600 bg-orange-50"
                    : "text-slate-500 hover:bg-slate-100"
                }`}
              >
                TO SIGN
                {listToSignFlat.length > 0 && (
                  <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] px-1.5 py-0.5 rounded-full shadow-sm">
                    {listToSignFlat.length}
                  </span>
                )}
              </button>

              <button
                onClick={() => setActiveTab("SIGNED")}
                className={`relative px-4 py-2 rounded-xl text-sm font-black uppercase tracking-wider transition-all lg:mr-4 ${
                  activeTab === "SIGNED"
                    ? "text-emerald-600 bg-emerald-50"
                    : "text-slate-500 hover:bg-slate-100"
                }`}
              >
                SIGNED
                {listSigned.length > 0 && searchTerm !== "" && (
                  <span className="absolute -top-1 -right-1 bg-emerald-500 text-white text-[10px] px-1.5 py-0.5 rounded-full shadow-sm">
                    {listSigned.length}
                  </span>
                )}
              </button>

              <div className="h-8 w-px bg-slate-200 hidden sm:block mx-2"></div>

              <label className="cursor-pointer bg-slate-900 hover:bg-emerald-600 text-white px-5 py-2.5 rounded-xl text-sm font-black uppercase tracking-widest shadow-md hover:shadow-lg transition-all flex items-center gap-2 shrink-0 group">
                <Upload
                  size={18}
                  className="group-hover:-translate-y-0.5 transition-transform"
                />
                <span className="hidden sm:inline">LOAD FILE</span>
                <input
                  type="file"
                  multiple
                  accept="application/pdf"
                  className="hidden"
                  onChange={handleFileUpload}
                />
              </label>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {searchTerm && (
          <div className="mb-6 p-4 bg-emerald-50 text-emerald-800 rounded-xl border border-emerald-200 font-bold flex items-center justify-between shadow-sm">
            <div className="flex items-center gap-3">
              <Search size={20} />
              <span>
                Resultados para:{" "}
                <span className="text-black bg-white px-2 py-0.5 rounded-md border border-emerald-300">
                  "{searchTerm}"
                </span>
              </span>
            </div>
            <button
              onClick={() => setSearchTerm("")}
              className="text-sm underline hover:text-emerald-900"
            >
              Limpiar Búsqueda
            </button>
          </div>
        )}

        {/* --- PESTAÑA 1: SO PENDING --- */}
        {activeTab === "PENDING" && (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 bg-white p-5 rounded-2xl shadow-sm border border-slate-200 gap-4">
              <h2 className="text-xl sm:text-2xl font-black text-slate-800 flex items-center gap-3">
                <Cloud className="text-blue-500" /> Órdenes Pendientes
              </h2>
              {selectedPending.length > 0 && (
                <div className="flex gap-2 w-full sm:w-auto flex-wrap sm:flex-nowrap justify-end">
                  <button
                    onClick={handleBulkDelete}
                    className="bg-red-100 hover:bg-red-600 text-red-600 hover:text-white font-black px-4 py-2.5 rounded-xl flex justify-center gap-2 items-center text-xs tracking-widest transition-all"
                  >
                    <Trash2 size={16} /> BORRAR
                  </button>
                  <button
                    onClick={() => {
                      setGroupClient(clientList[0]);
                      setIsGroupModalOpen(true);
                    }}
                    className="bg-indigo-100 hover:bg-indigo-600 text-indigo-700 hover:text-white font-black px-4 py-2.5 rounded-xl flex justify-center gap-2 items-center text-xs tracking-widest transition-all shadow-sm"
                  >
                    <Package size={16} /> AGRUPAR LOTE
                  </button>
                  <button
                    onClick={handleBulkMove}
                    className="bg-blue-600 hover:bg-blue-700 text-white font-black px-6 py-2.5 rounded-xl flex justify-center gap-2 items-center text-xs tracking-widest transition-all shadow-md"
                  >
                    MOVER A TO SIGN <ArrowRight size={16} />
                  </button>
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              {listPending.map((item) => (
                <div
                  key={item.id}
                  className={`bg-white rounded-2xl border transition-all flex flex-col overflow-hidden relative group ${
                    selectedPending.includes(item.id)
                      ? "border-blue-500 shadow-md shadow-blue-100 ring-1 ring-blue-500"
                      : "border-slate-200 shadow-sm hover:shadow-md"
                  }`}
                >
                  <button
                    onClick={() => handleDelete(item)}
                    className="absolute top-3 right-3 bg-slate-50 text-slate-400 hover:bg-red-500 hover:text-white p-2 rounded-lg transition-colors z-20"
                    title="Eliminar"
                  >
                    <Trash2 size={16} />
                  </button>
                  <div
                    className="p-6 flex-1 cursor-pointer"
                    onClick={() => toggleCheck(item.id)}
                  >
                    <p className="font-black text-2xl text-slate-800 pr-10 mb-2">
                      ORDER:{" "}
                      <span className="text-blue-600">{item.soNumber}</span>
                    </p>
                    <p className="font-bold text-sm text-slate-500 uppercase flex items-center gap-1.5">
                      <FileText size={14} /> {item.customerName}
                    </p>
                    {item.packagingType && (
                      <p className="text-xs font-bold text-indigo-700 bg-indigo-50 py-1 px-2.5 rounded-lg border border-indigo-100 inline-flex items-center gap-1.5 mt-2">
                        📦 {item.packagingType}
                      </p>
                    )}
                  </div>
                  <div
                    className={`px-6 py-3 flex items-center gap-3 cursor-pointer border-t ${
                      selectedPending.includes(item.id)
                        ? "bg-blue-50 border-blue-100 text-blue-700"
                        : "bg-slate-50 border-slate-100 text-slate-500 hover:bg-slate-100"
                    }`}
                    onClick={() => toggleCheck(item.id)}
                  >
                    {selectedPending.includes(item.id) ? (
                      <CheckSquare size={20} />
                    ) : (
                      <Square size={20} />
                    )}
                    <span className="text-xs font-black uppercase tracking-widest">
                      {selectedPending.includes(item.id)
                        ? "Seleccionada"
                        : "Seleccionar para mover"}
                    </span>
                  </div>
                </div>
              ))}
            </div>
            {listPending.length === 0 && (
              <div className="text-center py-20 bg-white border-2 border-dashed border-slate-300 rounded-3xl mt-6">
                <Cloud size={64} className="mx-auto text-slate-300 mb-4" />
                <p className="text-slate-500 font-bold text-xl mb-2">
                  {searchTerm
                    ? "No hay resultados en Pending"
                    : "La bandeja está limpia"}
                </p>
              </div>
            )}
          </div>
        )}

        {/* --- PESTAÑA 2: TO SIGN (AGRUPADA POR CLIENTE EN GRID PARA IPAD) --- */}
        {activeTab === "TO_SIGN" && (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            <h2 className="text-xl sm:text-2xl font-black text-slate-800 mb-6 flex items-center gap-3">
              <PenTool className="text-orange-500" /> Listas para Firmar
            </h2>

            {/* MAPEO DE AGRUPACIÓN POR CLIENTE Y BATCH ID */}
            {Object.entries(groupedToSign).map(([groupKey, orders]) => {
              const firstOrder = orders[0];
              const displayClient =
                firstOrder.customerName || "UNASSIGNED CUSTOMER";

              return (
                <div
                  key={groupKey}
                  className="mb-8 bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden"
                >
                  <div className="bg-slate-800 px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <h3 className="text-lg md:text-xl font-black text-white uppercase tracking-widest flex items-center gap-3">
                      <FolderOpen className="text-orange-400" /> {displayClient}
                    </h3>
                    <div className="flex items-center gap-3">
                      {firstOrder.packagingType && (
                        <span className="bg-indigo-600 text-white text-xs font-bold px-3 py-1 rounded-lg">
                          📦 {firstOrder.packagingType}
                        </span>
                      )}
                      <span className="bg-slate-700 border border-slate-600 text-white text-xs font-bold px-3 py-1 rounded-full w-fit">
                        {orders.length} Orders
                      </span>
                    </div>
                  </div>

                  <div className="p-4 md:p-6 bg-slate-50 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                    {orders.map((item) => (
                      <SignCard
                        key={item.id}
                        item={item}
                        processSignature={processSignature}
                        handleDelete={handleDelete}
                      />
                    ))}
                  </div>
                </div>
              );
            })}

            {listToSignFlat.length === 0 && (
              <div className="text-center py-20 bg-white border-2 border-dashed border-slate-300 rounded-3xl">
                <PenTool size={64} className="mx-auto text-slate-300 mb-4" />
                <p className="text-slate-500 font-bold text-xl">
                  {searchTerm
                    ? "No hay resultados en To Sign"
                    : "No hay entregas pendientes"}
                </p>
              </div>
            )}
          </div>
        )}

        {/* --- PESTAÑA 3: SO SIGNED --- */}
        {activeTab === "SIGNED" && (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 bg-white p-5 rounded-2xl shadow-sm border border-slate-200 gap-4">
              <h2 className="text-xl sm:text-2xl font-black text-slate-800 flex items-center gap-3">
                <CheckCircle className="text-emerald-500" /> Historial
                Completado
              </h2>

              <div className="flex flex-col sm:flex-row items-center gap-3 bg-emerald-50 p-3 rounded-xl border border-emerald-200 w-full md:w-auto">
                <div className="flex items-center gap-2 w-full sm:w-auto">
                  <span className="text-xs font-bold text-emerald-800 uppercase tracking-widest hidden sm:inline">
                    WhatsApp Report:
                  </span>
                  <input
                    type="date"
                    className="p-2.5 border border-emerald-200 rounded-lg text-sm font-bold text-slate-700 outline-none w-full sm:w-auto focus:border-emerald-500 bg-white"
                    value={reportDate}
                    onChange={(e) => setReportDate(e.target.value)}
                  />
                </div>

                <button
                  onClick={handleSelectUnshared}
                  className="w-full sm:w-auto bg-slate-200 hover:bg-slate-300 text-slate-700 px-4 py-2.5 rounded-lg font-bold text-xs uppercase tracking-widest transition-all"
                >
                  Select Unshared
                </button>

                <a
                  href="#"
                  onClick={generateWhatsappReport}
                  className="w-full sm:w-auto bg-[#25D366] hover:bg-[#128C7E] text-white px-5 py-2.5 rounded-lg font-black text-sm uppercase tracking-widest flex justify-center items-center gap-2 transition-all shadow-md hover:shadow-lg cursor-pointer"
                >
                  <MessageCircle size={18} />
                  {selectedSigned.length > 0
                    ? `Share (${selectedSigned.length})`
                    : "Share (Unshared)"}
                </a>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {listSigned.map((item) => (
                <div
                  key={item.id}
                  className={`bg-white rounded-2xl border transition-all flex flex-col md:flex-row justify-between items-start md:items-center p-6 shadow-sm hover:shadow-md relative group ${
                    selectedSigned.includes(item.id)
                      ? "border-emerald-500 shadow-emerald-100 ring-1 ring-emerald-500"
                      : "border-emerald-100"
                  }`}
                >
                  <button
                    onClick={() => handleDelete(item)}
                    className="absolute top-4 right-4 bg-slate-50 text-slate-400 hover:bg-red-500 hover:text-white p-2.5 rounded-xl transition-colors z-20 opacity-0 group-hover:opacity-100"
                    title="Eliminar"
                  >
                    <Trash2 size={16} />
                  </button>

                  <button
                    onClick={() => handleRevertToSign(item)}
                    className="absolute top-4 right-14 bg-slate-50 text-orange-500 hover:bg-orange-500 hover:text-white p-2.5 rounded-xl transition-colors z-20 opacity-0 group-hover:opacity-100"
                    title="Return to TO SIGN"
                  >
                    <RotateCcw size={16} />
                  </button>

                  <div className="flex gap-4 items-center w-full md:w-auto">
                    <div
                      onClick={() => toggleCheckSigned(item.id)}
                      className={`cursor-pointer flex items-center justify-center p-2 rounded-xl transition-colors ${
                        selectedSigned.includes(item.id)
                          ? "text-emerald-600 bg-emerald-100"
                          : "text-slate-300 bg-slate-50 hover:bg-slate-100"
                      }`}
                    >
                      {selectedSigned.includes(item.id) ? (
                        <CheckSquare size={24} />
                      ) : (
                        <Square size={24} />
                      )}
                    </div>

                    <div className="pr-8 md:pr-12">
                      <p className="font-black text-3xl text-slate-800 tracking-tight mb-1">
                        ORDER{" "}
                        <span className="text-emerald-600">
                          {item.soNumber}
                        </span>
                      </p>
                      <p className="font-bold text-sm text-slate-500 uppercase tracking-widest mb-1">
                        {item.customerName}
                      </p>

                      {item.packagingType && (
                        <p className="text-[10px] font-bold text-indigo-700 bg-indigo-50 py-1 px-2.5 rounded-lg border border-indigo-100 inline-flex items-center gap-1.5 mt-1 mr-2">
                          📦 {item.packagingType}
                        </p>
                      )}

                      {item.sharedViaWhatsapp && (
                        <span className="text-[10px] font-bold text-blue-600 bg-blue-50 py-1 px-2.5 rounded-lg border border-blue-100 inline-flex items-center gap-1.5 mt-1 mr-2">
                          <CheckCircle size={12} /> ALREADY SHARED
                        </span>
                      )}

                      <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 py-1 px-2.5 rounded-lg border border-emerald-100 inline-flex items-center gap-1.5 mt-1">
                        <Clock size={12} /> Firmado el {item.signedAt}
                      </span>
                    </div>
                  </div>

                  <a
                    href={item.signedUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="w-full md:w-auto mt-4 md:mt-0 bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 font-black uppercase tracking-widest py-3 px-6 rounded-xl transition-colors flex justify-center items-center gap-2"
                  >
                    VER PDF <ArrowRight size={18} />
                  </a>
                </div>
              ))}
            </div>
            {listSigned.length === 0 && (
              <div className="text-center py-20 bg-white border-2 border-dashed border-slate-300 rounded-3xl">
                <CheckCircle
                  size={64}
                  className="mx-auto text-slate-300 mb-4"
                />
                <p className="text-slate-500 font-bold text-xl">
                  {searchTerm
                    ? "No hay resultados en Signed"
                    : "El historial está vacío"}
                </p>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
};

export default App;
