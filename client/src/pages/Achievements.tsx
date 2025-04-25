import { useQuery } from "@tanstack/react-query";
import { Achievement } from "@shared/schema";

const Achievements = () => {
  const { data: achievements, isLoading } = useQuery<Achievement[]>({
    queryKey: ['/api/achievements'],
  });

  return (
    <section id="achievements" className="py-16 md:py-24 bg-background">
      <div className="container mx-auto px-6">
        <h2 className="text-3xl font-bold font-serif text-primary mb-12 text-center">Academic Achievements</h2>
        
        {isLoading ? (
          <div className="text-center py-8">Loading achievements...</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {achievements?.map((achievement) => (
              <div key={achievement.id} className="bg-white rounded-lg shadow-md overflow-hidden">
                <div className="h-48 overflow-hidden">
                  <img 
                    src={achievement.imageUrl} 
                    alt={achievement.title} 
                    className="w-full h-full object-cover"
                    width="600"
                    height="400"
                  />
                </div>
                <div className="p-6">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-xl font-serif text-primary">{achievement.title}</h3>
                    <span className="text-sm text-secondary">{achievement.year}</span>
                  </div>
                  <p className="mb-4">{achievement.description}</p>
                  <div className="text-sm text-secondary">
                    <i className={`${achievement.iconClass} mr-2 text-accent`}></i>
                    {achievement.highlight}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

export default Achievements;
