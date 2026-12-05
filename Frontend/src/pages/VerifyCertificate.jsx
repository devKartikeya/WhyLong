import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";

const API_URL = import.meta.env.VITE_API_URL;

const formatDate = (date) => {
    if (!date) return "—";

    return new Date(date).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "long",
        year: "numeric",
    });
};

const VerifyCertificate = () => {
    const { certificateId } = useParams();

    const [loading, setLoading] = useState(true);
    const [result, setResult] = useState(null);

    useEffect(() => {
        const verify = async () => {
            try {
                setLoading(true);

                const response = await fetch(
                    `${API_URL}/certificates/verify/${encodeURIComponent(certificateId)}`
                );

                const data = await response.json();

                setResult(data);
            } catch (error) {
                setResult({
                    status: "error",
                    message: "Unable to connect to the verification server.",
                });
            } finally {
                setLoading(false);
            }
        };

        verify();
    }, [certificateId]);

    const certificate = result?.certificate;

    return (
        <main className="min-h-screen bg-[#faf9f6] flex items-center justify-center p-5">
            <div className="w-full mt-20 max-w-xl bg-white rounded-2xl shadow-sm border border-gray-200 p-7 sm:p-10">

                {/* Branding */}
                <div className="text-center mb-8">
                    <h1 className="text-3xl font-bold tracking-tight text-gray-900">
                        WhyLong
                    </h1>
                    <p className="text-sm text-gray-500 mt-2">
                        Certificate Verification Portal
                    </p>
                </div>

                {loading ? (
                    <div className="text-center py-12">
                        <div className="animate-spin rounded-full h-10 w-10 border-4 border-gray-200 border-t-black mx-auto" />
                        <p className="text-gray-500 mt-4">
                            Verifying certificate...
                        </p>
                    </div>
                ) : (
                    <>
                        {/* VALID */}
                        {result?.status === "valid" && certificate && (
                            <div>
                                <div className="text-center mb-8">
                                    <div className="mx-auto mb-4 w-16 h-16 rounded-full bg-green-100 text-green-600 flex items-center justify-center text-3xl">
                                        ✓
                                    </div>

                                    <h2 className="text-2xl font-bold text-green-700">
                                        Certificate Verified
                                    </h2>

                                    <p className="text-gray-500 text-sm mt-2">
                                        This certificate is authentic and currently valid.
                                    </p>
                                </div>

                                <div className="space-y-4 border rounded-xl p-5">
                                    <Detail label="Recipient Name" value={certificate.recipientName} />
                                    <Detail label="Internship Role" value={certificate.role} />
                                    <Detail label="Certificate ID" value={certificate.certificateId} />
                                    <Detail label="Start Date" value={formatDate(certificate.startDate)} />
                                    <Detail label="Completion Date" value={formatDate(certificate.endDate)} />
                                    <Detail label="Issue Date" value={formatDate(certificate.issueDate)} />
                                </div>
                            </div>
                        )}

                        {/* REVOKED */}
                        {result?.status === "revoked" && (
                            <div className="text-center py-5">
                                <div className="mx-auto mb-4 w-16 h-16 rounded-full bg-red-100 text-red-600 flex items-center justify-center text-3xl">
                                    !
                                </div>

                                <h2 className="text-2xl font-bold text-red-700">
                                    Certificate Revoked
                                </h2>

                                <p className="text-gray-600 mt-3">
                                    This certificate was previously issued but is no longer valid.
                                </p>

                                {certificate && (
                                    <div className="mt-6 border rounded-xl p-5 text-left space-y-4">
                                        <Detail label="Recipient" value={certificate.recipientName} />
                                        <Detail label="Role" value={certificate.role} />
                                        <Detail label="Certificate ID" value={certificate.certificateId} />
                                        <Detail label="Revoked On" value={formatDate(certificate.revokedAt)} />
                                    </div>
                                )}
                            </div>
                        )}

                        {/* NOT FOUND */}
                        {result?.status === "not_found" && (
                            <div className="text-center py-8">
                                <div className="mx-auto mb-4 w-16 h-16 rounded-full bg-yellow-100 text-yellow-600 flex items-center justify-center text-3xl">
                                    ?
                                </div>

                                <h2 className="text-2xl font-bold text-gray-900">
                                    Certificate Not Found
                                </h2>

                                <p className="text-gray-500 mt-3">
                                    We couldn't find a certificate matching this ID.
                                    Please check the certificate number.
                                </p>
                            </div>
                        )}

                        {/* SERVER ERROR */}
                        {result?.status === "error" && (
                            <div className="text-center py-8">
                                <h2 className="text-xl font-bold text-red-600">
                                    Verification Unavailable
                                </h2>
                                <p className="text-gray-500 mt-3">
                                    {result.message}
                                </p>
                            </div>
                        )}
                    </>
                )}

                <div className="border-t mt-8 pt-5 text-center">
                    <p className="text-xs text-gray-400">
                        Official certificate verification service
                    </p>
                    <p className="text-xs text-gray-400 mt-1">
                        © {new Date().getFullYear()} WhyLong
                    </p>
                </div>
            </div>
        </main>
    );
};

const Detail = ({ label, value }) => (
    <div>
        <p className="text-xs uppercase tracking-wide text-gray-400 mb-1">
            {label}
        </p>
        <p className="text-sm font-semibold text-gray-800 break-words">
            {value || "—"}
        </p>
    </div>
);

export default VerifyCertificate;
