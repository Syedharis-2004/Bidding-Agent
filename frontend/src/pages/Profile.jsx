import React, { useState, useEffect } from 'react';
import { useStore } from '../store/useStore';
import GlassCard from '../components/GlassCard';
import { 
  User, Mail, FileText, Upload, Plus, X, Check,
  GitBranch, Globe, Briefcase, Link as LinkIcon
} from 'lucide-react';

const Profile = () => {
  const { profile, updateProfile, uploadResume, loading, error, clearError } = useStore();
  
  const [fullName, setFullName] = useState('');
  const [bio, setBio] = useState('');
  const [experience, setExperience] = useState('Intermediate');
  const [hourlyRate, setHourlyRate] = useState(25);
  const [skills, setSkills] = useState([]);
  const [skillInput, setSkillInput] = useState('');
  const [portfolioInput, setPortfolioInput] = useState('');
  const [portfolioLinks, setPortfolioLinks] = useState([]);
  const [githubUrl, setGithubUrl] = useState('');
  const [linkedinUrl, setLinkedinUrl] = useState('');
  
  const [success, setSuccess] = useState(false);
  const [resumeFile, setResumeFile] = useState(null);
  const [uploadSuccess, setUploadSuccess] = useState(false);

  useEffect(() => {
    if (profile) {
      setFullName(profile.full_name || '');
      setBio(profile.bio || '');
      setExperience(profile.experience || 'Intermediate');
      setHourlyRate(profile.hourly_rate || 25);
      setSkills(profile.skills || []);
      setPortfolioLinks(profile.portfolio_links || []);
      setGithubUrl(profile.github_url || '');
      setLinkedinUrl(profile.linkedin_url || '');
    }
  }, [profile]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    clearError();
    setSuccess(false);

    const ok = await updateProfile({
      full_name: fullName,
      bio: bio,
      experience: experience,
      hourly_rate: parseFloat(hourlyRate) || 0,
      skills: skills,
      portfolio_links: portfolioLinks,
      github_url: githubUrl,
      linkedin_url: linkedinUrl
    });

    if (ok) {
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    }
  };

  const handleResumeSubmit = async (e) => {
    e.preventDefault();
    if (!resumeFile) return;
    setUploadSuccess(false);
    
    const ok = await uploadResume(resumeFile);
    if (ok) {
      setUploadSuccess(true);
      setResumeFile(null);
      setTimeout(() => setUploadSuccess(false), 3000);
    }
  };

  const addSkill = (e) => {
    e.preventDefault();
    if (skillInput.trim() && !skills.includes(skillInput.trim())) {
      setSkills([...skills, skillInput.trim()]);
      setSkillInput('');
    }
  };

  const removeSkill = (indexToRemove) => {
    setSkills(skills.filter((_, idx) => idx !== indexToRemove));
  };

  const addPortfolio = (e) => {
    e.preventDefault();
    if (portfolioInput.trim() && !portfolioLinks.includes(portfolioInput.trim())) {
      setPortfolioLinks([...portfolioLinks, portfolioInput.trim()]);
      setPortfolioInput('');
    }
  };

  const removePortfolio = (indexToRemove) => {
    setPortfolioLinks(portfolioLinks.filter((_, idx) => idx !== indexToRemove));
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl font-bold tracking-wider text-white">Freelancer Profile</h1>
        <p className="text-xs text-glassSub mt-1">Configure your portfolio, skills, and resume details so our AI Agents can generate highly accurate pitch alignments</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Left Side: Photo, resume, links (1 col) */}
        <div className="lg:col-span-1 space-y-6">
          <GlassCard className="text-center space-y-4">
            <div className="w-20 h-20 bg-indigo-600/20 text-indigo-400 border border-indigo-500/20 rounded-full flex items-center justify-center mx-auto shadow-glow">
              <User className="h-10 w-10" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white">{fullName || 'Freelancer Name'}</h3>
              <p className="text-xs text-glassSub mt-0.5">{experience}</p>
            </div>

            {/* Resume Upload Box */}
            <form onSubmit={handleResumeSubmit} className="pt-4 border-t border-white/5 space-y-3">
              <div className="text-left">
                <label className="block text-[10px] font-bold text-glassSub uppercase tracking-wider mb-2">
                  Upload Resume (PDF)
                </label>
                <div className="relative border border-dashed border-white/10 hover:border-indigo-500/30 rounded-xl p-4 text-center cursor-pointer transition-colors bg-white/[0.01]">
                  <input
                    type="file"
                    accept=".pdf,.doc,.docx"
                    onChange={(e) => setResumeFile(e.target.files[0])}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  />
                  <Upload className="h-5 w-5 text-glassSub mx-auto mb-1.5" />
                  <span className="text-[10px] text-glassSub block">
                    {resumeFile ? resumeFile.name : 'Select PDF or Word doc'}
                  </span>
                </div>
              </div>

              {resumeFile && (
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full glass-btn-primary py-2 text-xs"
                >
                  {loading ? 'Uploading...' : 'Save Resume'}
                </button>
              )}

              {uploadSuccess && (
                <div className="p-2 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[10px] rounded-xl flex items-center gap-1.5 justify-center">
                  <Check className="h-3 w-3" />
                  <span>Resume uploaded successfully</span>
                </div>
              )}
              
              {profile?.resume_path && (
                <div className="flex items-center gap-2 justify-center text-[10px] text-indigo-400 mt-2 bg-indigo-500/5 p-2 rounded-xl border border-indigo-500/10">
                  <FileText className="h-3.5 w-3.5" />
                  <span className="truncate">Resume Loaded</span>
                </div>
              )}
            </form>
          </GlassCard>
        </div>

        {/* Right Side: Profile Details Form (2 cols) */}
        <form onSubmit={handleSubmit} className="lg:col-span-2 space-y-6">
          <GlassCard className="space-y-6">
            {success && (
              <div className="p-4 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs rounded-xl flex items-center gap-2">
                <Check className="h-4 w-4" />
                <span>Profile updated successfully!</span>
              </div>
            )}

            {error && (
              <div className="p-4 bg-red-500/10 border border-red-500/20 text-red-400 text-xs rounded-xl flex items-center gap-2">
                <X className="h-4 w-4" />
                <span>{error}</span>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div>
                <label className="block text-xs font-semibold text-glassSub uppercase tracking-wider mb-2">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full glass-input"
                  placeholder="John Doe"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-glassSub uppercase tracking-wider mb-2">
                  Hourly Rate ($/hr)
                </label>
                <input
                  type="number"
                  required
                  value={hourlyRate}
                  onChange={(e) => setHourlyRate(e.target.value)}
                  className="w-full glass-input"
                  placeholder="45"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-glassSub uppercase tracking-wider mb-2">
                Professional Bio
              </label>
              <textarea
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                className="w-full glass-input h-28 resize-none"
                placeholder="Brief summary of your professional expertise, domains, and core projects..."
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div>
                <label className="block text-xs font-semibold text-glassSub uppercase tracking-wider mb-2">
                  Experience Level
                </label>
                <select
                  value={experience}
                  onChange={(e) => setExperience(e.target.value)}
                  className="w-full glass-input bg-darkBg"
                >
                  <option value="Entry Level">Entry Level</option>
                  <option value="Intermediate">Intermediate / Mid-level</option>
                  <option value="Senior Level">Senior / Lead Developer</option>
                  <option value="Expert Consultant">Expert Consultant / Architect</option>
                </select>
              </div>

              <div className="space-y-2">
                <label className="block text-xs font-semibold text-glassSub uppercase tracking-wider">
                  Social Links
                </label>
                <div className="space-y-3">
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-white/30">
                      <GitBranch className="h-4 w-4" />
                    </span>
                    <input
                      type="url"
                      value={githubUrl}
                      onChange={(e) => setGithubUrl(e.target.value)}
                      className="w-full glass-input pl-9 py-2 text-xs"
                      placeholder="https://github.com/username"
                    />
                  </div>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-white/30">
                      <Globe className="h-4 w-4" />
                    </span>
                    <input
                      type="url"
                      value={linkedinUrl}
                      onChange={(e) => setLinkedinUrl(e.target.value)}
                      className="w-full glass-input pl-9 py-2 text-xs"
                      placeholder="https://linkedin.com/in/username"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Skills tagging box */}
            <div className="space-y-3">
              <label className="block text-xs font-semibold text-glassSub uppercase tracking-wider">
                Skills / Technologies
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={skillInput}
                  onChange={(e) => setSkillInput(e.target.value)}
                  className="flex-1 glass-input py-2 text-xs"
                  placeholder="Add skill (e.g. React, Docker)"
                />
                <button
                  type="button"
                  onClick={addSkill}
                  className="glass-btn-secondary px-3 py-2 text-xs flex items-center gap-1 shrink-0"
                >
                  <Plus className="h-4 w-4" />
                  <span>Add</span>
                </button>
              </div>

              <div className="flex flex-wrap gap-2 pt-2">
                {skills.length === 0 ? (
                  <span className="text-xs text-glassSub italic">No skills listed yet</span>
                ) : (
                  skills.map((s, idx) => (
                    <span
                      key={idx}
                      className="inline-flex items-center gap-1.5 text-xs bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 px-3 py-1 rounded-xl"
                    >
                      <span>{s}</span>
                      <button
                        type="button"
                        onClick={() => removeSkill(idx)}
                        className="text-indigo-400 hover:text-red-400"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </span>
                  ))
                )}
              </div>
            </div>

            {/* Portfolio Links list */}
            <div className="space-y-3 pt-2">
              <label className="block text-xs font-semibold text-glassSub uppercase tracking-wider">
                Portfolio Links
              </label>
              <div className="flex gap-2">
                <input
                  type="url"
                  value={portfolioInput}
                  onChange={(e) => setPortfolioInput(e.target.value)}
                  className="flex-1 glass-input py-2 text-xs"
                  placeholder="https://mywebsite.com/projects"
                />
                <button
                  type="button"
                  onClick={addPortfolio}
                  className="glass-btn-secondary px-3 py-2 text-xs flex items-center gap-1 shrink-0"
                >
                  <Plus className="h-4 w-4" />
                  <span>Add Link</span>
                </button>
              </div>

              <div className="space-y-2 pt-1">
                {portfolioLinks.length === 0 ? (
                  <span className="text-xs text-glassSub italic">No portfolio links added</span>
                ) : (
                  portfolioLinks.map((url, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between text-xs bg-white/5 border border-white/10 px-3 py-2 rounded-xl"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <LinkIcon className="h-3.5 w-3.5 text-glassSub shrink-0" />
                        <span className="truncate text-indigo-400">{url}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => removePortfolio(idx)}
                        className="text-glassSub hover:text-red-400 p-1 rounded hover:bg-white/5 shrink-0"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Submit Button */}
            <div className="pt-4 border-t border-white/5 flex justify-end">
              <button type="submit" className="glass-btn-primary text-xs">
                Save Profile
              </button>
            </div>
          </GlassCard>
        </form>
      </div>
    </div>
  );
};

export default Profile;
