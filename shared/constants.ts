export const CATEGORIES = [
  { value: "Plumbing", label: "Plumbing", icon: "🔧" },
  { value: "Electrical", label: "Electrical", icon: "⚡" },
  { value: "AC Repair", label: "AC Repair", icon: "❄️" },
  { value: "Painting", label: "Painting", icon: "🎨" },
  { value: "Carpentry", label: "Carpentry", icon: "🪵" },
  { value: "Cleaning", label: "Cleaning", icon: "🧹" },
  { value: "Tutoring", label: "Tutoring", icon: "📚" },
  { value: "Other", label: "Other", icon: "🔨" },
];

export const JOB_STATUSES = {
  open: { label: "Open", color: "bg-green-100 text-green-800" },
  "in-progress": { label: "In Progress", color: "bg-blue-100 text-blue-800" },
  completed: { label: "Completed", color: "bg-gray-100 text-gray-800" },
  cancelled: { label: "Cancelled", color: "bg-red-100 text-red-800" },
};

export const PRICE_TYPES = [
  { value: "fixed", label: "Fixed Price" },
  { value: "hourly", label: "Hourly Rate" },
  { value: "negotiable", label: "Negotiable" },
];

export const QUETTA_AREAS = [
  "Jinnah Road",
  "Satellite Town",
  "Zarghoon Road",
  "Brewery Road",
  "Airport Road",
  "Kuchlak Road",
  "Sariab Road",
  "Quetta Cantt",
  "Kirani Road",
  "Spini Road",
  "Model Town",
  "Shahbaz Town",
];

// Quetta coordinates for map center
export const QUETTA_CENTER = { lat: 30.1798, lng: 66.975 };
