const OverviewCard = ({ title = "Title", description = "Description" }) => {
  return (
    <div className="p-4 border-r border-white/20 last-of-type:border-0">
      <p className="text-lg font-medium mb-2">{title}</p>
      <p className="text-lg">{description}</p>
    </div>
  );
};

export default OverviewCard;
