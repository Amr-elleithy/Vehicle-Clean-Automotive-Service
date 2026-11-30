import { useState, useEffect } from "react";
import { Pencil, Trash2 } from "lucide-react";
import { bikers_off_days, updateBikerOffDays } from "../../../api_contents/api";

const DAYS_AR = {
  0: "الأحد",
  1: "الإثنين",
  2: "الثلاثاء",
  3: "الأربعاء",
  4: "الخميس",
  5: "الجمعة",
  6: "السبت",
};

// 0 = Sunday ... 6 = Saturday
const DAY_OPTIONS = [
  { value: "6", label: "السبت" },
  { value: "0", label: "الأحد" },
  { value: "1", label: "الإثنين" },
  { value: "2", label: "الثلاثاء" },
  { value: "3", label: "الأربعاء" },
  { value: "4", label: "الخميس" },
  { value: "5", label: "الجمعة" },
];

// Backend messages -> Arabic (unknown messages are shown as they come)
const ERROR_AR = {
  "Biker has orders now": "لا يمكن تحديد عطلة، البايكر لديه طلبات حالياً",
};

const getErrorMessage = (err, fallback) => {
  const msg = err?.response?.data?.message;
  const text = Array.isArray(msg) ? msg.join(", ") : msg;
  return ERROR_AR[text] || text || fallback;
};

// Removes empty values such as [""] that the backend may return
const cleanDays = (biker) =>
  (Array.isArray(biker?.off_days) ? biker.off_days : []).filter(
    (d) => d !== "" && d !== null && d !== undefined,
  );

export default function Vacations_management({ refreshKey }) {
  const [status] = useState("all");
  const [sortType] = useState("automatic");
  const [currentPage, setCurrentPage] = useState(1);
  const [limit] = useState(10);
  const [bikersList, setBikersList] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Edit modal state
  const [editingBiker, setEditingBiker] = useState(null);
  const [editDays, setEditDays] = useState([]);
  const [saving, setSaving] = useState(false);
  const [editError, setEditError] = useState(null);

  // Delete modal state
  const [deletingBiker, setDeletingBiker] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState(null);

  const totalPages = Math.max(1, Math.ceil(total / limit));

  const formatOffDays = (biker) => {
    const days = cleanDays(biker);
    if (days.length === 0) return "No off days";
    return days.map((d) => DAYS_AR[Number(d)] ?? d).join(", ");
  };

  const fetchBikers = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await bikers_off_days(
        currentPage,
        limit,
        "",
        sortType,
        status,
      );
      const data = res?.data ?? res;
      setBikersList(data?.bikers || []);
      setTotal(data?.bikersCount || 0);
    } catch (err) {
      console.error(err);
      setError("حدث خطأ أثناء تحميل البيانات");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(fetchBikers, 300);
    return () => clearTimeout(timer);
  }, [currentPage, limit, sortType, status, refreshKey]);

  /* ---------- Edit ---------- */
  const handleEdit = (biker) => {
    setEditingBiker(biker);
    setEditDays(cleanDays(biker).map(String));
    setEditError(null);
  };

  const closeEdit = () => {
    setEditingBiker(null);
    setEditDays([]);
    setEditError(null);
  };

  const toggleEditDay = (value) => {
    setEditDays((prev) =>
      prev.includes(value) ? prev.filter((d) => d !== value) : [...prev, value],
    );
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    if (editDays.length === 0) {
      setEditError(
        "يرجى تحديد يوم واحد على الأقل (أو استخدم زر الحذف لإزالة العطلة)",
      );
      return;
    }
    setSaving(true);
    setEditError(null);
    try {
      await updateBikerOffDays(editingBiker.user_id, editDays);
      closeEdit();
      fetchBikers();
    } catch (err) {
      console.error(err.response?.data || err);
      setEditError(getErrorMessage(err, "حدث خطأ أثناء حفظ التعديلات"));
    } finally {
      setSaving(false);
    }
  };

  /* ---------- Delete (clears all off days) ---------- */
  const handleDelete = (biker) => {
    setDeletingBiker(biker);
    setDeleteError(null);
  };

  const closeDelete = () => {
    setDeletingBiker(null);
    setDeleteError(null);
  };

  const confirmDelete = async () => {
    setDeleting(true);
    setDeleteError(null);
    try {
      await updateBikerOffDays(deletingBiker.user_id, []);
      closeDelete();
      fetchBikers();
    } catch (err) {
      console.error(err.response?.data || err);
      setDeleteError(getErrorMessage(err, "حدث خطأ أثناء حذف العطلة"));
    } finally {
      setDeleting(false);
    }
  };

  const thClass = "py-3 px-4 text-right font-medium text-gray-600";

  return (
    <div dir="rtl" className="bg-white rounded-lg shadow-sm">
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr className="border-b border-gray-200">
              <th className={thClass}>#</th>
              <th className={thClass}>اسم البايكر</th>
              <th className={thClass}>الايام المحددة</th>
              <th className={thClass}></th>
              <th className={thClass}></th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={5} className="text-center py-8 text-gray-500">
                  جاري التحميل...
                </td>
              </tr>
            ) : error ? (
              <tr>
                <td colSpan={5} className="text-center py-8 text-red-500">
                  {error}
                </td>
              </tr>
            ) : bikersList.length === 0 ? (
              <tr>
                <td colSpan={5} className="text-center py-8 text-gray-500">
                  لا يوجد بايكرز في عطلة
                </td>
              </tr>
            ) : (
              bikersList.map((biker, index) => (
                <tr
                  key={biker.id}
                  className="border-b border-gray-100 last:border-0 hover:bg-gray-50 transition-colors"
                >
                  <td className="py-3 px-4 text-gray-600">
                    {(currentPage - 1) * limit + index + 1}
                  </td>
                  <td className="py-3 px-4 text-gray-800">
                    {biker.user?.first_name} {biker.user?.last_name}
                  </td>
                  <td className="py-3 px-4 text-gray-700">
                    {formatOffDays(biker)}
                  </td>
                  <td className="py-3 px-2 w-10">
                    <button
                      onClick={() => handleEdit(biker)}
                      className="p-2 text-gray-700 hover:text-blue-600 transition-colors"
                      title="تعديل"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                  </td>
                  <td className="py-3 px-2 w-10">
                    <button
                      onClick={() => handleDelete(biker)}
                      className="p-2 text-red-500 hover:text-red-700 transition-colors"
                      title="حذف"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="flex justify-center items-center gap-2 p-4">
        <button
          onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
          disabled={currentPage === 1}
          className={`px-3 py-1 rounded-lg border ${
            currentPage === 1
              ? "bg-gray-100 text-gray-400 cursor-not-allowed"
              : "bg-white hover:bg-gray-100"
          }`}
        >
          السابق
        </button>
        <span className="text-sm text-gray-600">
          {currentPage} / {totalPages}
        </span>
        <button
          onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
          disabled={currentPage === totalPages}
          className={`px-3 py-1 rounded-lg border ${
            currentPage === totalPages
              ? "bg-gray-100 text-gray-400 cursor-not-allowed"
              : "bg-white hover:bg-gray-100"
          }`}
        >
          التالي
        </button>
      </div>

      {/* ---------- Edit modal ---------- */}
      {editingBiker && (
        <div
          className="fixed inset-0 bg-black/40 flex items-center justify-center z-50"
          onClick={closeEdit}
        >
          <div
            dir="rtl"
            className="bg-white rounded-xl shadow-2xl w-full max-w-lg"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="border-b p-6">
              <h2 className="text-xl font-bold">تعديل أيام العطلة</h2>
              <p className="text-sm text-gray-500 mt-1">
                {editingBiker.user?.first_name} {editingBiker.user?.last_name}
              </p>
            </div>

            <form onSubmit={handleEditSubmit} className="p-6">
              {editError && (
                <div className="mb-4 text-red-600 text-sm">{editError}</div>
              )}

              <label className="block mb-2 text-sm font-medium text-gray-700">
                حدد الأيام
              </label>
              <div className="flex flex-wrap gap-2">
                {DAY_OPTIONS.map((d) => {
                  const active = editDays.includes(d.value);
                  return (
                    <button
                      key={d.value}
                      type="button"
                      onClick={() => toggleEditDay(d.value)}
                      disabled={saving}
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

              <div className="flex justify-end gap-3 pt-4 border-t mt-6">
                <button
                  type="button"
                  onClick={closeEdit}
                  disabled={saving}
                  className="px-6 py-2 rounded-lg border"
                >
                  تراجع
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-6 py-2 rounded-lg bg-blue-600 text-white font-semibold disabled:opacity-50"
                >
                  {saving ? "جاري الحفظ..." : "حفظ التعديلات"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ---------- Delete modal ---------- */}
      {deletingBiker && (
        <div
          className="fixed inset-0 bg-black/40 flex items-center justify-center z-50"
          onClick={closeDelete}
        >
          <div
            dir="rtl"
            className="bg-white rounded-xl shadow-2xl w-full max-w-md"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="border-b p-6">
              <h2 className="text-xl font-bold">حذف العطلة</h2>
            </div>

            <div className="p-6">
              {deleteError && (
                <div className="mb-4 text-red-600 text-sm">{deleteError}</div>
              )}

              <p className="text-gray-700">
                هل أنت متأكد من حذف أيام عطلة{" "}
                <span className="font-bold">
                  {deletingBiker.user?.first_name}{" "}
                  {deletingBiker.user?.last_name}
                </span>
                ؟
              </p>
              <p className="text-sm text-gray-500 mt-2">
                الأيام الحالية: {formatOffDays(deletingBiker)}
              </p>

              <div className="flex justify-end gap-3 pt-4 border-t mt-6">
                <button
                  type="button"
                  onClick={closeDelete}
                  disabled={deleting}
                  className="px-6 py-2 rounded-lg border"
                >
                  تراجع
                </button>
                <button
                  type="button"
                  onClick={confirmDelete}
                  disabled={deleting}
                  className="px-6 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white font-semibold disabled:opacity-50"
                >
                  {deleting ? "جاري الحذف..." : "حذف"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}