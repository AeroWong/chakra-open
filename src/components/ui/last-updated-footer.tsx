export default function LastUpdatedFooter() {
  const today = new Date();
  const oneMonthAgo = new Date(today);
  oneMonthAgo.setMonth(today.getMonth() - 1);
  
  const formattedDate = oneMonthAgo.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });

  return (
    <div className="border-t border-gray-200 pt-8 mt-12">
      <p className="text-sm text-gray-500">
        Last Updated: {formattedDate}
      </p>
    </div>
  );
}
