export default function Skills() {
  return (
    <section className="min-h-screen bg-[#0a192f] text-white flex flex-col items-center justify-center px-6">
      {/* Section Title */}
      <h2 className="text-3xl md:text-4xl font-bold text-[#64ffda] mb-8">
        02. <span className="text-white">My Skills</span>
      </h2>

      {/* Skills Grid */}
      <div className="grid md:grid-cols-3 gap-8 w-full max-w-5xl">
        {/* Frontend */}
        <div className="bg-[#112240] p-6 rounded-2xl shadow-lg">
          <h3 className="text-[#64ffda] text-xl font-semibold mb-4">
            Frontend
          </h3>
          <div className="flex flex-wrap gap-3">
            {["HTML5", "CSS3", "JavaScript", "React.js", "Redux", "Bootstrap", "Tailwind CSS"].map(skill => (
              <span key={skill} className="bg-[#0a192f] px-3 py-1 rounded-lg shadow">
                {skill}
              </span>
            ))}
          </div>
        </div>

        {/* Backend */}
        <div className="bg-[#112240] p-6 rounded-2xl shadow-lg">
          <h3 className="text-[#64ffda] text-xl font-semibold mb-4">
            Backend
          </h3>
          <div className="flex flex-wrap gap-3">
            {["Node.js", "Express.js", "Python", "Django", "RESTful APIs", "GraphQL"].map(skill => (
              <span key={skill} className="bg-[#0a192f] px-3 py-1 rounded-lg shadow">
                {skill}
              </span>
            ))}
          </div>
        </div>

        {/* Tools & More */}
        <div className="bg-[#112240] p-6 rounded-2xl shadow-lg">
          <h3 className="text-[#64ffda] text-xl font-semibold mb-4">
            Tools & More
          </h3>
          <div className="flex flex-wrap gap-3">
            {["Git & GitHub", "Docker", "MongoDB", "PostgreSQL", "Firebase", "AWS"].map(skill => (
              <span key={skill} className="bg-[#0a192f] px-3 py-1 rounded-lg shadow">
                {skill}
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

