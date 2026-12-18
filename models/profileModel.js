// models/profileModel.js — data layer: stores profiles in an array
const profiles = [
  {
    id: 1,
    name: 'Aruzhan Sadykova',
    email: 'aruzhan@example.com',
    title: 'Frontend Developer',
    bio: 'Builds responsive web interfaces with React.',
    skills: ['HTML', 'CSS', 'React'],
  },
  {
    id: 2,
    name: 'Daniyar Akhmetov',
    email: 'daniyar@example.com',
    title: 'Backend Developer',
    bio: 'Designs REST APIs with Node.js and Express.',
    skills: ['Node.js', 'Express', 'MongoDB'],
  },
];

let nextId = 3;

function findAll() {
  return profiles;
}

function findById(id) {
  return profiles.find((p) => p.id === id);
}

function create(data) {
  const profile = {
    id: nextId++,
    name: data.name.trim(),
    email: data.email.trim(),
    title: data.title.trim(),
    bio: data.bio.trim(),
    skills: data.skills || [],
  };
  profiles.push(profile);
  return profile;
}

function update(id, data) {
  const profile = findById(id);
  if (!profile) return null;

  profile.name = data.name.trim();
  profile.email = data.email.trim();
  profile.title = data.title.trim();
  profile.bio = data.bio.trim();
  profile.skills = data.skills || [];
  return profile;
}

function remove(id) {
  const index = profiles.findIndex((p) => p.id === id);
  if (index === -1) return null;
  return profiles.splice(index, 1)[0]; // removes and returns the deleted profile
}

module.exports = { findAll, findById, create, update, remove };
