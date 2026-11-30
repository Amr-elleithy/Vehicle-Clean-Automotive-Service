import { useState } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import { updateBikerProfile } from "../../../api_contents/api";

export default function EditBiker() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const biker = location.state?.biker;
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [form, setForm] = useState({
    first_name: biker?.user?.first_name || "",
    last_name: biker?.user?.last_name || "",
    phone: (biker?.user?.phone || "").replace("+966", ""),
    email: biker?.user?.email || "",
  });

  const preserved = {
    off_days: biker?.off_days || "",
    start_latitude: biker?.start_latitude ?? "",
    start_longitude: biker?.start_longitude ?? "",
    in_active_start_date: biker?.in_active_start_date || "",
    in_active_end_date: biker?.in_active_end_date || "",
  };

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const validate = () => {
    if (!form.first_name.trim()) return "الاسم الأول مطلوب";
    if (!form.last_name.trim()) return "الاسم الأخير مطلوب";
    if (!/^5\d{8}$/.test(form.phone))
      return "رقم الجوال غير صحيح (مثال: 5xxxxxxxx)";
    if (!/^\S+@\S+\.\S+$/.test(form.email)) return "البريد الإلكتروني غير صحيح";
    return null;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }

    setSaving(true);
    setError(null);
    try {
      await updateBikerProfile(id, {
        first_name: form.first_name,
        last_name: form.last_name,
        phone: `+966${form.phone}`,
        email: form.email,
        ...preserved,
      });
      navigate("/admin/manage_bikers");
    } catch (err) {
      setError("حدث خطأ أثناء حفظ التعديلات");
    } finally {
      setSaving(false);
    }
  };

  if (!biker) {
    return (
      <div dir="rtl" className="p-6 text-center text-gray-500">
        لا توجد بيانات — الرجاء العودة والمحاولة مرة أخرى
      </div>
    );
  }

  return (
    <div
      dir="rtl"
      className="p-6 max-w-lg mx-auto bg-white rounded-lg shadow-sm"
    >
      <h2 className="text-lg font-semibold mb-6 text-gray-800">
        تعديل بيانات السائق
      </h2>

      {error && (
        <div className="mb-4 text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            الاسم الأول
          </label>
          <input
            type="text"
            value={form.first_name}
            onChange={(e) => handleChange("first_name", e.target.value)}
            className="border border-gray-300 rounded-lg px-3 py-2 w-full text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            الاسم الأخير
          </label>
          <input
            type="text"
            value={form.last_name}
            onChange={(e) => handleChange("last_name", e.target.value)}
            className="border border-gray-300 rounded-lg px-3 py-2 w-full text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            رقم الجوال
          </label>
          <div
            className="flex items-center border border-gray-300 rounded-lg overflow-hidden focus-within:ring-2 focus-within:ring-blue-500"
            dir="ltr"
          >
            <span
              className="flex items-center gap-1.5 px-3 py-2 bg-gray-50 text-gray-600 text-sm border-r border-gray-300 select-none"
              dir="ltr"
            >
              <img
                src="https://flagcdn.com/w20/sa.png"
                alt="Saudi Arabia Flag"
                className="w-5 h-auto rounded-sm object-cover"
              />
              <span>+966</span>
            </span>
            <input
              type="text"
              inputMode="numeric"
              maxLength={9}
              placeholder="5xxxxxxxx"
              value={form.phone}
              onChange={(e) =>
                handleChange("phone", e.target.value.replace(/\D/g, ""))
              }
              dir="ltr"
              className="px-3 py-2 w-full text-sm focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            البريد الإلكتروني
          </label>
          <input
            type="email"
            value={form.email}
            onChange={(e) => handleChange("email", e.target.value)}
            dir="ltr"
            className="border border-gray-300 rounded-lg px-3 py-2 w-full text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div className="flex gap-3 pt-4">
          <button
            type="submit"
            disabled={saving}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700 disabled:opacity-50 transition-colors"
          >
            {saving ? "جاري الحفظ..." : "حفظ التعديلات"}
          </button>
          <button
            type="button"
            onClick={() => navigate("/admin/manage_bikers")}
            className="px-4 py-2 border border-gray-300 rounded-lg text-sm hover:bg-gray-50 transition-colors"
          >
            إلغاء
          </button>
        </div>
      </form>
    </div>
  );
}