import { CheckCircle, Shield } from "lucide-react";

export function TrustBadges() {
  return (
    <div className="flex flex-col sm:flex-row justify-center items-center space-y-4 sm:space-y-0 sm:space-x-8">
      <div className="flex items-center text-gray-900 font-semibold">
        <CheckCircle className="h-5 w-5 text-green-600 mr-2" />
        <span>ASME A17.1 Compliant</span>
      </div>
      <div className="flex items-center text-gray-900 font-semibold">
        <Shield className="h-5 w-5 text-black mr-2" />
        <span>No data leaves your browser</span>
      </div>
    </div>
  );
}
