import { useState, useEffect } from "react";
import Bikers_list from "./Bikers_tabs/Bikers_list.jsx";
import Vacations_management from "./Bikers_tabs/Vacations_management";
import { registerBiker, bikers, updateBikerOffDays } from "../../api_contents/api";
import MapPicker from "./MapPicker";

// 0 = Sunday ... 6 = Saturday (matches the backend's off_days values)
const DAY_OPTIONS = [
  { value: "6", label: "السبت" },
  { value: "0", label: "الأحد" },
  { value: "1", label: "الإثنين" },
  { value: "2", label: "الثلاثاء" },
  { value: "3", label: "الأربعاء" },
  { value: "4", label: "الخميس" },
  { value: "5", label: "الجمعة" },
];

const ERROR_AR = {
  "Biker has orders now": "لا يمكن تحديد عطلة، البايكر لديه طلبات حالياً",
};
const getErrorMessage = (err, fallback) => {
  const msg = err?.response?.data?.message;
  const text = Array.isArray(msg) ? msg.join(", ") : msg;
  return ERROR_AR[text] || text || fallback;
};

const emptyBikerForm = {
  first_name: "",
  last_name: "",
  phone: "",
  email: "",
  start_latitude: "",
  start_longitude: "",
};

export default function Bikers_management() {
  const [activeTab, setActiveTab] = useState("bikers_list");
  const [showBikerForm, setShowBikerForm] = useState(false);
  const [showVacationForm, setShowVacationForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0);
  const [vacationRefreshKey, setVacationRefreshKey] = useState(0);
  const [fieldErrors, setFieldErrors] = useState({});
  const [bikerFormData, setBikerFormData] = useState({
    first_name: "",
    last_name: "",
    phone: "",
    email: "",
    start_latitude: "",
    start_longitude: "",
  });
  const [selectedBiker, setSelectedBiker] = useState("");
  const [selectedDays, setSelectedDays] = useState([]);
  const [vacationBikers, setVacationBikers] = useState([]);
  const [loadingVacationBikers, setLoadingVacationBikers] = useState(false);

  const fetchVacationBikers = async () => {
    setLoadingVacationBikers(true);
    try {
      const res = await bikers(1, 1000, "", "automatic", "all");
      setVacationBikers(res?.data?.bikers || []);
    } catch (err) {
      console.error("Failed to load bikers", err);
      setVacationBikers([]);
    } finally {
      setLoadingVacationBikers(false);
    }
  };

  useEffect(() => {
    if (showVacationForm) fetchVacationBikers();
  }, [showVacationForm]);

  /* ---------- Biker form ---------- */
  const handleBikerChange = (e) => {
    const { name, value } = e.target;
    if (name === "phone") {
      const digits = value.replace(/\D/g, "").slice(0, 9);
      setBikerFormData((prev) => ({ ...prev, phone: digits }));
      setFieldErrors((prev) => ({ ...prev, phone: null }));
      return;
    }
    setBikerFormData((prev) => ({ ...prev, [name]: value }));
  };

  const closeBikerForm = () => {
    setBikerFormData(emptyBikerForm);
    setSubmitError(null);
    setFieldErrors({});
    setShowBikerForm(false);
  };

  const handleBikerSubmit = async (e) => {
    e.preventDefault();
    const errors = {};
    if (bikerFormData.phone.length !== 9) {
      errors.phone = "رقم الجوال يجب أن يتكون من 9 أرقام";
    }
    if (
      bikerFormData.start_latitude === "" ||
      bikerFormData.start_longitude === ""
    ) {
      errors.location = "الرجاء تحديد الموقع على الخريطة";
    }

    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setSubmitting(true);
    setSubmitError(null);
    try {
      await registerBiker({
        first_name: bikerFormData.first_name,
        last_name: bikerFormData.last_name,
        phone: `+966${bikerFormData.phone}`,
        email: bikerFormData.email,
        start_latitude: bikerFormData.start_latitude,
        start_longitude: bikerFormData.start_longitude,
      });
      closeBikerForm();
      setRefreshKey((k) => k + 1);
    } catch (err) {
      console.error("Failed to add biker", err.response?.data || err);
      setSubmitError("حدث خطأ أثناء إضافة البايكر");
    } finally {
      setSubmitting(false);
    }
  };

  /* ---------- Vacation form ---------- */
  const closeVacationForm = () => {
    setSelectedBiker("");
    setSelectedDays([]);
    setSubmitError(null);
    setShowVacationForm(false);
  };

  // When a biker is chosen, pre-select his current off days
  const handleSelectBiker = (userId) => {
    setSelectedBiker(userId);
    const biker = vacationBikers.find((b) => b.user_id === userId);
    const days = (biker?.off_days || []).filter((d) => d !== "").map(String);
    setSelectedDays(days);
  };

  const toggleDay = (value) => {
    setSelectedDays((prev) =>
      prev.includes(value) ? prev.filter((d) => d !== value) : [...prev, value],
    );
  };

  const handleVacationSubmit = async (e) => {
    e.preventDefault();

    if (selectedDays.length === 0) {
      setSubmitError("يرجى تحديد يوم واحد على الأقل");
      return;
    }

    setSubmitting(true);
    setSubmitError(null);
    try {
      await updateBikerOffDays(selectedBiker, selectedDays);
      closeVacationForm();
      setVacationRefreshKey((k) => k + 1);
      setRefreshKey((k) => k + 1);
    } catch (err) {
      console.error("Failed to set off days", err.response?.data || err);
      setSubmitError(getErrorMessage(err, "حدث خطأ أثناء إضافة العطلة"));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="p-6">
      <div className="flex flex-row justify-between items-center w-full">
        <h1 className="text-2xl font-bold mb-6">ادارة البايكرز</h1>

        <div className="flex flex-row gap-3">
          {activeTab === "bikers_list" ? (
            <button
              onClick={() => setShowBikerForm(true)}
              className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-4 py-2 rounded-lg transition"
            >
              اضافة بايكر جديد
            </button>
          ) : (
            <button
              onClick={() => setShowVacationForm(true)}
              className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-4 py-2 rounded-lg transition"
            >
              اضافة عطلة جديدة
            </button>
          )}
        </div>

        {/* ---------- Add biker modal ---------- */}
        {showBikerForm && (
          <div
            className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4"
            onClick={closeBikerForm}
          >
            <div
              className="bg-white rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex justify-between items-center border-b p-6 shrink-0">
                <h2 className="text-2xl font-bold">إضافة بايكر جديد</h2>
              </div>

              <div className="p-6 overflow-y-auto">
                {submitError && (
                  <div className="mb-4 text-red-600 text-sm text-right">
                    {" "}
                    {submitError}{" "}
                  </div>
                )}
                <form
                  onSubmit={handleBikerSubmit}
                  className="grid grid-cols-2 gap-4"
                >
                  <input
                    type="text"
                    name="first_name"
                    value={bikerFormData.first_name}
                    onChange={handleBikerChange}
                    placeholder="الاسم الأول"
                    className="border rounded-lg p-3 text-right"
                    required
                  />

                  <input
                    type="text"
                    name="last_name"
                    value={bikerFormData.last_name}
                    onChange={handleBikerChange}
                    placeholder="اسم العائلة"
                    className="border rounded-lg p-3 text-right"
                    required
                  />

                  <div className="col-span-2">
                    <label className="block mb-2 font-medium text-right">
                      رقم الجوال
                    </label>
                    <div
                      className="flex items-center border border-gray-300 rounded-lg overflow-hidden focus-within:ring-2 focus-within:ring-blue-500"
                      dir="ltr"
                    >
                      <span className="flex items-center gap-1.5 px-3 py-3 bg-gray-50 text-gray-600 text-sm border-r border-gray-300 select-none">
                        <img
                          src="https://flagcdn.com/w20/sa.png"
                          alt="Saudi Arabia"
                          className="w-5 h-auto rounded-sm object-cover"
                        />
                        <span className="font-semibold">+966</span>
                      </span>
                      <input
                        type="tel"
                        name="phone"
                        value={bikerFormData.phone}
                        onChange={handleBikerChange}
                        placeholder="XXXXXXXXX"
                        maxLength={9}
                        className="w-full p-3 text-sm focus:outline-none"
                        required
                      />
                    </div>
                    {fieldErrors.phone && (
                      <p className="text-red-600 text-sm mt-1 text-right">
                        {fieldErrors.phone}
                      </p>
                    )}
                  </div>

                  <div className="col-span-2">
                    <label className="block mb-2 font-medium">
                      البريد الإلكتروني
                    </label>
                    <input
                      type="email"
                      name="email"
                      value={bikerFormData.email}
                      onChange={handleBikerChange}
                      placeholder="example@email.com"
                      className="w-full border rounded-lg p-3 text-right"
                      required
                    />
                  </div>

                  <div className="col-span-2">
                    <div
                      className={
                        fieldErrors.location
                          ? "rounded-lg ring-2 ring-red-500"
                          : ""
                      }
                    >
                      <MapPicker
                        latitude={bikerFormData.start_latitude}
                        longitude={bikerFormData.start_longitude}
                        onChange={({ lat, lng }) => {
                          setBikerFormData((prev) => ({
                            ...prev,
                            start_latitude: lat,
                            start_longitude: lng,
                          }));
                          setFieldErrors((prev) => ({
                            ...prev,
                            location: null,
                          }));
                        }}
                      />
                    </div>
                    {fieldErrors.location && (
                      <p className="text-red-600 text-sm mt-1 text-right">
                        {fieldErrors.location}
                      </p>
                    )}
                  </div>

                  <div className="col-span-2 flex justify-end gap-3 pt-4 border-t mt-2">
                    <button
                      type="button"
                      onClick={closeBikerForm}
                      className="px-6 py-2 rounded-lg border"
                      disabled={submitting}
                    >
                      تراجع
                    </button>
                    <button
                      type="submit"
                      disabled={submitting}
                      className="px-6 py-2 rounded-lg bg-blue-600 text-white font-semibold disabled:opacity-50"
                    >
                      {submitting ? "جاري الإضافة..." : "اضافة بايكر جديد"}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        )}

        {/* ---------- Add vacation modal ---------- */}
        {showVacationForm && (
          <div
            className="fixed inset-0 bg-black/40 flex items-center justify-center z-50"
            onClick={closeVacationForm}
          >
            <div
              className="bg-white rounded-xl shadow-2xl w-full max-w-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex justify-between items-center border-b p-6">
                <h2 className="text-2xl font-bold">
                  اضافة عطلات دورية للبايكر
                </h2>
              </div>

              <div className="p-6">
                <h2 className="p-2">
                  يمكنك اختيار مدة وايام محددة بالتاريخ واليوم
                </h2>

                {submitError && (
                  <div className="mb-4 p-3 rounded-lg bg-red-50 text-red-600 text-sm text-right">
                    {submitError}
                  </div>
                )}

                <form
                  onSubmit={handleVacationSubmit}
                  className="grid grid-cols-2 gap-4"
                >
                  {/* Choose biker */}
                  <div className="col-span-2">
                    <label className="block mb-2 text-sm font-medium text-gray-700">
                      حدد البايكر المراد اضافته
                    </label>
                    <select
                      value={selectedBiker}
                      onChange={(e) => handleSelectBiker(e.target.value)}
                      disabled={loadingVacationBikers || submitting}
                      required
                      className="w-full border border-gray-300 rounded-lg px-4 py-3 bg-white text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="">
                        {loadingVacationBikers
                          ? "جاري تحميل البايكرز..."
                          : "حدد البايكر"}
                      </option>
                      {vacationBikers.map((biker) => (
                        <option key={biker.id} value={biker.user_id}>
                          {biker.user?.first_name} {biker.user?.last_name}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Choose off days */}
                  <div className="col-span-2">
                    <label className="block mb-2 text-sm font-medium text-gray-700">
                      حدد الأيام
                    </label>

                    <div className="flex flex-wrap gap-2">
                      {DAY_OPTIONS.map((d) => {
                        const active = selectedDays.includes(d.value);
                        return (
                          <button
                            key={d.value}
                            type="button"
                            onClick={() => toggleDay(d.value)}
                            disabled={submitting}
                            aria-pressed={active}
                            className={`px-4 py-2 rounded-full border text-sm font-medium transition disabled:opacity-50 ${
                              active
                                ? "bg-blue-600 border-blue-600 text-white"
                                : "bg-white border-gray-300 text-gray-700 hover:bg-gray-100"
                            }`}
                          >
                            {d.label}
                          </button>
                        );
                      })}
                    </div>

                    <p className="text-xs text-gray-500 mt-2">
                      اضغط على اليوم لتحديده أو إلغاء تحديده
                    </p>
                  </div>

                  <div className="col-span-2 flex justify-end gap-3 pt-4 border-t mt-2">
                    <button
                      type="button"
                      onClick={closeVacationForm}
                      className="px-6 py-2 rounded-lg border"
                      disabled={submitting}
                    >
                      تراجع
                    </button>
                    <button
                      type="submit"
                      disabled={submitting}
                      className="px-6 py-2 rounded-lg bg-blue-600 text-white font-semibold disabled:opacity-50"
                    >
                      {submitting ? "جاري الحفظ..." : "حفظ العطلة"}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="bg-white rounded-xl shadow-lg overflow-hidden">
        {/* Tabs */}
        <div className="flex border-b">
          <button
            onClick={() => setActiveTab("bikers_list")}
            className={`flex-1 py-4 font-semibold transition ${
              activeTab === "bikers_list"
                ? "bg-blue-600 text-white"
                : "bg-gray-100 hover:bg-gray-200"
            }`}
          >
            قائمة البايكرز
          </button>
          <button
            onClick={() => setActiveTab("Vacations_management")}
            className={`flex-1 py-4 font-semibold transition ${
              activeTab === "Vacations_management"
                ? "bg-blue-600 text-white"
                : "bg-gray-100 hover:bg-gray-200"
            }`}
          >
            ادارة الاجازات والعطلات
          </button>
        </div>

        {/* Content */}
        <div className="p-6">
          {activeTab === "bikers_list" && (
            <Bikers_list refreshKey={refreshKey} />
          )}
          {activeTab === "Vacations_management" && (
            <Vacations_management refreshKey={vacationRefreshKey} />
          )}
        </div>
      </div>
    </div>
  );
}