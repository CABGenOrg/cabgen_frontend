import MicroreactWarning from "@/components/dashboard/MicroreactWarning";
import { getSafeExternalUrl } from "@/lib/urls";

const MicroreactDashboard = () => {
  const microreactURL = getSafeExternalUrl(process.env.MICROREACT_URL);

  return (
    <>
      <MicroreactWarning />
      {microreactURL && (
        <iframe
          src={microreactURL}
          width="100%"
          height="100%"
          className="w-[95vw] h-[180vh] border-none p-0 m-0"
          title="Genomic Network Data on Microreact"
          loading="lazy"
          referrerPolicy="no-referrer"
          allowFullScreen
        ></iframe>
      )}
    </>
  );
};

export default MicroreactDashboard;
