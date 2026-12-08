import { useEffect, useState } from "react";
import {
  Plus,
  Search,
  BookOpen,
  Edit,
  Trash2,
  Eye,
  X,
  Save,
  Send,
  ChevronDown,
  ChevronUp,
  Image,
  Video,
  Clock,
  Layers,
  GraduationCap,
  Star,
  ArrowLeft,
} from "lucide-react";

import { Link } from "react-router-dom";
import api from "../../services/api";
import "./AdminCourseManagement.css";

const initialForm = {
  title: "",
  description: "",
  instructor: "",
  instructorBio: "",
  category: "Web Development",
  level: "Beginner",
  format: "Self-paced",
  duration: "",
  price: 0,
  originalPrice: 0,
  thumbnail: "",
  skills: "",
  learningOutcomes: "",
  prerequisites: "",
  isFeatured: false,
  status: "draft",
  curriculum: [
    {
      title: "Introduction",
      duration: "30 min",
      lessons: [
        {
          title: "Course Introduction",
          duration: "10 min",
          description: "",
          content: "",
          videoUrl: "",
          isPreview: true,
        },
      ],
    },
  ],
};

const getList = (data) => {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.courses)) return data.courses;
  if (Array.isArray(data?.data)) return data.data;
  return [];
};

const splitValues = (value) =>
  value
    .split(/[\n,]/)
    .map((item) => item.trim())
    .filter(Boolean);

const AdminCourseManagement = () => {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const [expandedModules, setExpandedModules] = useState([0]);

  const [form, setForm] = useState(initialForm);

  const [message, setMessage] = useState({
    type: "",
    text: "",
  });

  // ---------------- FETCH COURSES ----------------

  const fetchCourses = async () => {
    try {
      setLoading(true);

      const response = await api.get("/admin/courses");

      setCourses(getList(response.data));
    } catch (error) {
      console.error("Course loading error:", error);

      setMessage({
        type: "error",
        text: error.response?.data?.message || "Unable to load courses.",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCourses();
  }, []);

  // ---------------- FORM HANDLING ----------------

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const resetForm = () => {
    setForm(initialForm);
    setEditingId(null);
    setExpandedModules([0]);
    setShowForm(false);
  };

  const openCreateForm = () => {
    setForm(initialForm);
    setEditingId(null);
    setExpandedModules([0]);
    setShowForm(true);
    setMessage({ type: "", text: "" });
  };

  // ---------------- EDIT COURSE ----------------

  const editCourse = (course) => {
    setEditingId(course._id);

    setForm({
      title: course.title || "",
      description: course.description || "",
      instructor: course.instructor || "",
      instructorBio: course.instructorBio || "",
      category: course.category || "Web Development",
      level: course.level || "Beginner",
      format: course.format || "Self-paced",
      duration: course.duration || "",
      price: course.price ?? 0,
      originalPrice: course.originalPrice ?? 0,
      thumbnail: course.thumbnail || "",
      skills: Array.isArray(course.skills) ? course.skills.join(", ") : "",
      learningOutcomes: Array.isArray(course.learningOutcomes)
        ? course.learningOutcomes.join("\n")
        : "",
      prerequisites: Array.isArray(course.prerequisites)
        ? course.prerequisites.join("\n")
        : "",
      isFeatured: Boolean(course.isFeatured),
      status: course.status || "draft",

      curriculum:
        course.curriculum?.length > 0
          ? course.curriculum.map((module) => ({
              title: module.title || "",
              duration: module.duration || "",
              lessons: (module.lessons || []).map((lesson) => ({
                title: lesson.title || "",
                duration: lesson.duration || "",
                description: lesson.description || "",
                content: lesson.content || "",
                videoUrl:
                  lesson.videoUrl || lesson.videoURL || lesson.video || "",
                isPreview: Boolean(lesson.isPreview),
              })),
            }))
          : initialForm.curriculum,
    });

    setExpandedModules((course.curriculum || []).map((_, index) => index));

    setShowForm(true);
    setMessage({ type: "", text: "" });

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // ---------------- MODULE MANAGEMENT ----------------

  const addModule = () => {
    const newIndex = form.curriculum.length;

    setForm((previous) => ({
      ...previous,
      curriculum: [
        ...previous.curriculum,
        {
          title: `Module ${newIndex + 1}`,
          duration: "",
          lessons: [
            {
              title: "",
              duration: "",
              description: "",
              content: "",
              videoUrl: "",
              isPreview: false,
            },
          ],
        },
      ],
    }));

    setExpandedModules((previous) => [...previous, newIndex]);
  };

  const removeModule = (moduleIndex) => {
    if (!window.confirm("Delete this module and all its lessons?")) {
      return;
    }

    setForm((previous) => ({
      ...previous,
      curriculum: previous.curriculum.filter(
        (_, index) => index !== moduleIndex,
      ),
    }));

    setExpandedModules((previous) =>
      previous
        .filter((index) => index !== moduleIndex)
        .map((index) => (index > moduleIndex ? index - 1 : index)),
    );
  };

  const updateModule = (moduleIndex, field, value) => {
    setForm((previous) => {
      const curriculum = [...previous.curriculum];

      curriculum[moduleIndex] = {
        ...curriculum[moduleIndex],
        [field]: value,
      };

      return { ...previous, curriculum };
    });
  };

  const toggleModule = (index) => {
    setExpandedModules((previous) =>
      previous.includes(index)
        ? previous.filter((item) => item !== index)
        : [...previous, index],
    );
  };

  // ---------------- LESSON MANAGEMENT ----------------

  const addLesson = (moduleIndex) => {
    setForm((previous) => {
      const curriculum = [...previous.curriculum];

      curriculum[moduleIndex] = {
        ...curriculum[moduleIndex],
        lessons: [
          ...curriculum[moduleIndex].lessons,
          {
            title: "",
            duration: "",
            description: "",
            content: "",
            videoUrl: "",
            isPreview: false,
          },
        ],
      };

      return { ...previous, curriculum };
    });
  };

  const removeLesson = (moduleIndex, lessonIndex) => {
    setForm((previous) => {
      const curriculum = [...previous.curriculum];

      curriculum[moduleIndex] = {
        ...curriculum[moduleIndex],
        lessons: curriculum[moduleIndex].lessons.filter(
          (_, index) => index !== lessonIndex,
        ),
      };

      return { ...previous, curriculum };
    });
  };

  const updateLesson = (moduleIndex, lessonIndex, field, value) => {
    setForm((previous) => {
      const curriculum = [...previous.curriculum];

      const lessons = [...curriculum[moduleIndex].lessons];

      lessons[lessonIndex] = {
        ...lessons[lessonIndex],
        [field]: value,
      };

      curriculum[moduleIndex] = {
        ...curriculum[moduleIndex],
        lessons,
      };

      return { ...previous, curriculum };
    });
  };

  // ---------------- VALIDATION ----------------

  const validateForm = () => {
    if (!form.title.trim()) {
      return "Course title is required.";
    }

    if (!form.description.trim()) {
      return "Course description is required.";
    }

    if (!form.instructor.trim()) {
      return "Instructor name is required.";
    }

    if (Number(form.price) < 0 || Number(form.originalPrice) < 0) {
      return "Course prices cannot be negative.";
    }

    if (
      Number(form.originalPrice) > 0 &&
      Number(form.price) > Number(form.originalPrice)
    ) {
      return "Selling price cannot exceed original price.";
    }

    if (form.curriculum.length === 0) {
      return "Add at least one module.";
    }

    for (let i = 0; i < form.curriculum.length; i++) {
      const module = form.curriculum[i];

      if (!module.title.trim()) {
        return `Module ${i + 1} needs a title.`;
      }

      if (module.lessons.length === 0) {
        return `Add at least one lesson in Module ${i + 1}.`;
      }

      for (let j = 0; j < module.lessons.length; j++) {
        if (!module.lessons[j].title.trim()) {
          return `Lesson ${j + 1} in Module ${i + 1} needs a title.`;
        }
      }
    }

    return null;
  };

  // ---------------- SAVE COURSE ----------------

  const saveCourse = async (status) => {
    const validationError = validateForm();

    if (validationError) {
      setMessage({
        type: "error",
        text: validationError,
      });

      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    const payload = {
      ...form,

      price: Number(form.price),
      originalPrice: Number(form.originalPrice),

      skills: splitValues(form.skills),
      learningOutcomes: splitValues(form.learningOutcomes),
      prerequisites: splitValues(form.prerequisites),

      status,
    };

    try {
      setSaving(true);
      setMessage({ type: "", text: "" });

      if (editingId) {
        await api.put(`/admin/courses/${editingId}`, payload);
      } else {
        await api.post("/admin/courses", payload);
      }

      setMessage({
        type: "success",
        text: editingId
          ? "Course updated successfully!"
          : status === "published"
            ? "Course published successfully!"
            : "Course saved successfully!",
      });

      resetForm();
      await fetchCourses();
    } catch (error) {
      console.error("Course saving error:", error);

      setMessage({
        type: "error",
        text:
          error.response?.data?.message ||
          "Unable to save course. Please try again.",
      });
    } finally {
      setSaving(false);
    }
  };

  // ---------------- DELETE COURSE ----------------

  const deleteCourse = async (courseId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this course? This action cannot be undone.",
    );

    if (!confirmed) return;

    try {
      await api.delete(`/admin/courses/${courseId}`);

      setCourses((previous) =>
        previous.filter((course) => course._id !== courseId),
      );

      setMessage({
        type: "success",
        text: "Course deleted successfully.",
      });
    } catch (error) {
      setMessage({
        type: "error",
        text: error.response?.data?.message || "Unable to delete course.",
      });
    }
  };

  // ---------------- FILTER COURSES ----------------

  const filteredCourses = courses.filter((course) => {
    const matchesSearch =
      course.title?.toLowerCase().includes(search.toLowerCase()) ||
      course.category?.toLowerCase().includes(search.toLowerCase()) ||
      course.instructor?.toLowerCase().includes(search.toLowerCase());

    const matchesStatus =
      statusFilter === "all" || course.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const publishedCount = courses.filter(
    (course) => course.status === "published",
  ).length;

  const draftCount = courses.filter(
    (course) => course.status === "draft",
  ).length;

  const totalLessons = form.curriculum.reduce(
    (total, module) => total + module.lessons.length,
    0,
  );

  // ---------------- FORM UI ----------------

  if (showForm) {
    return (
      <div className="course-management-page">
        <div className="course-form-topbar">
          <button className="back-button" onClick={resetForm}>
            <ArrowLeft size={18} />
            Back to Courses
          </button>

          <div className="course-form-actions">
            <button
              className="save-draft-button"
              disabled={saving}
              onClick={() => saveCourse("draft")}
            >
              <Save size={17} />
              Save Draft
            </button>

            <button
              className="publish-button"
              disabled={saving}
              onClick={() => saveCourse("published")}
            >
              <Send size={17} />
              {saving ? "Saving..." : "Publish Course"}
            </button>
          </div>
        </div>

        <div className="course-form-heading">
          <div>
            <span className="course-eyebrow">COURSE MANAGEMENT</span>

            <h1>{editingId ? "Edit Course" : "Create New Course"}</h1>

            <p>Add course information, modules and lessons.</p>
          </div>

          <div className="course-form-count">
            <div>
              <Layers size={19} />
              <span>{form.curriculum.length} Modules</span>
            </div>

            <div>
              <BookOpen size={19} />
              <span>{totalLessons} Lessons</span>
            </div>
          </div>
        </div>

        {message.text && (
          <div className={`course-alert ${message.type}`}>{message.text}</div>
        )}

        <div className="course-editor-layout">
          {/* LEFT: COURSE DETAILS */}

          <div className="course-editor-main">
            <section className="editor-card">
              <div className="editor-section-heading">
                <div className="editor-icon">
                  <BookOpen size={20} />
                </div>

                <div>
                  <h2>Basic Information</h2>
                  <p>General information about your course.</p>
                </div>
              </div>

              <div className="editor-field">
                <label>Course Title *</label>

                <input
                  name="title"
                  value={form.title}
                  onChange={handleChange}
                  placeholder="Example: Complete MERN Stack Development"
                />
              </div>

              <div className="editor-field">
                <label>Course Description *</label>

                <textarea
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  rows="5"
                  placeholder="Describe what students will learn..."
                />
              </div>

              <div className="editor-grid-2">
                <div className="editor-field">
                  <label>Instructor Name *</label>

                  <input
                    name="instructor"
                    value={form.instructor}
                    onChange={handleChange}
                    placeholder="Instructor name"
                  />
                </div>

                <div className="editor-field">
                  <label>Instructor Bio</label>

                  <input
                    name="instructorBio"
                    value={form.instructorBio}
                    onChange={handleChange}
                    placeholder="Short instructor introduction"
                  />
                </div>
              </div>

              <div className="editor-grid-2">
                <div className="editor-field">
                  <label>Category</label>

                  <select
                    name="category"
                    value={form.category}
                    onChange={handleChange}
                  >
                    <option>Web Development</option>
                    <option>App Development</option>
                    <option>Data Science</option>
                    <option>AI & Machine Learning</option>
                    <option>Cybersecurity</option>
                    <option>UI/UX Design</option>
                    <option>Business</option>
                    <option>Marketing</option>
                    <option>Cloud Computing</option>
                    <option>Other</option>
                  </select>
                </div>

                <div className="editor-field">
                  <label>Difficulty Level</label>

                  <select
                    name="level"
                    value={form.level}
                    onChange={handleChange}
                  >
                    <option>Beginner</option>
                    <option>Intermediate</option>
                    <option>Advanced</option>
                  </select>
                </div>
              </div>

              <div className="editor-grid-2">
                <div className="editor-field">
                  <label>Course Format</label>

                  <select
                    name="format"
                    value={form.format}
                    onChange={handleChange}
                  >
                    <option value="self-paced">Self-paced</option>
                    <option value="live">Live</option>
                    <option value="hybrid">Hybrid</option>
                  </select>
                </div>

                <div className="editor-field">
                  <label>Course Duration</label>

                  <input
                    name="duration"
                    value={form.duration}
                    onChange={handleChange}
                    placeholder="Example: 12 hours"
                  />
                </div>
              </div>
            </section>

            {/* PRICING */}

            <section className="editor-card">
              <div className="editor-section-heading">
                <div className="editor-icon">
                  <Star size={20} />
                </div>

                <div>
                  <h2>Pricing & Visibility</h2>
                  <p>Set your course price and visibility.</p>
                </div>
              </div>

              <div className="editor-grid-2">
                <div className="editor-field">
                  <label>Selling Price (₹)</label>

                  <input
                    type="number"
                    min="0"
                    name="price"
                    value={form.price}
                    onChange={handleChange}
                  />
                </div>

                <div className="editor-field">
                  <label>Original Price (₹)</label>

                  <input
                    type="number"
                    min="0"
                    name="originalPrice"
                    value={form.originalPrice}
                    onChange={handleChange}
                  />
                </div>
              </div>

              <label className="editor-checkbox">
                <input
                  type="checkbox"
                  name="isFeatured"
                  checked={form.isFeatured}
                  onChange={handleChange}
                />

                <span>Feature this course on the homepage</span>
              </label>
            </section>

            {/* THUMBNAIL */}

            <section className="editor-card">
              <div className="editor-section-heading">
                <div className="editor-icon">
                  <Image size={20} />
                </div>

                <div>
                  <h2>Course Thumbnail</h2>
                  <p>Add a publicly accessible image URL.</p>
                </div>
              </div>

              <div className="editor-field">
                <label>Thumbnail Image URL</label>

                <input
                  name="thumbnail"
                  value={form.thumbnail}
                  onChange={handleChange}
                  placeholder="https://example.com/course-image.jpg"
                />
              </div>

              {form.thumbnail && (
                <div className="thumbnail-preview">
                  <img
                    src={form.thumbnail}
                    alt="Course thumbnail preview"
                    onError={(e) => {
                      e.currentTarget.style.display = "none";
                    }}
                  />
                </div>
              )}
            </section>

            {/* SKILLS */}

            <section className="editor-card">
              <div className="editor-section-heading">
                <div className="editor-icon">
                  <GraduationCap size={20} />
                </div>

                <div>
                  <h2>Skills & Learning Outcomes</h2>
                  <p>Tell students what they will gain.</p>
                </div>
              </div>

              <div className="editor-field">
                <label>Skills</label>

                <textarea
                  name="skills"
                  value={form.skills}
                  onChange={handleChange}
                  placeholder="React, Node.js, MongoDB, Express..."
                  rows="3"
                />

                <small>Separate skills using commas.</small>
              </div>

              <div className="editor-field">
                <label>Learning Outcomes</label>

                <textarea
                  name="learningOutcomes"
                  value={form.learningOutcomes}
                  onChange={handleChange}
                  placeholder={
                    "Build full-stack applications\nCreate REST APIs\nDeploy applications"
                  }
                  rows="4"
                />

                <small>Write one outcome per line.</small>
              </div>

              <div className="editor-field">
                <label>Prerequisites</label>

                <textarea
                  name="prerequisites"
                  value={form.prerequisites}
                  onChange={handleChange}
                  placeholder="Basic JavaScript knowledge..."
                  rows="3"
                />
              </div>
            </section>

            {/* CURRICULUM */}

            <section className="editor-card curriculum-editor">
              <div className="editor-section-heading">
                <div className="editor-icon">
                  <Layers size={20} />
                </div>

                <div>
                  <h2>Course Curriculum</h2>
                  <p>
                    Organize your course into modules and individual lessons.
                  </p>
                </div>
              </div>

              {form.curriculum.map((module, moduleIndex) => (
                <div className="module-editor" key={moduleIndex}>
                  <div className="module-editor-header">
                    <button
                      className="module-collapse-button"
                      onClick={() => toggleModule(moduleIndex)}
                      type="button"
                    >
                      {expandedModules.includes(moduleIndex) ? (
                        <ChevronUp size={19} />
                      ) : (
                        <ChevronDown size={19} />
                      )}

                      <span>Module {moduleIndex + 1}</span>
                    </button>

                    <button
                      type="button"
                      className="remove-module-button"
                      onClick={() => removeModule(moduleIndex)}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>

                  {expandedModules.includes(moduleIndex) && (
                    <div className="module-editor-body">
                      <div className="editor-grid-2">
                        <div className="editor-field">
                          <label>Module Title *</label>

                          <input
                            value={module.title}
                            onChange={(e) =>
                              updateModule(moduleIndex, "title", e.target.value)
                            }
                            placeholder="Example: React Fundamentals"
                          />
                        </div>

                        <div className="editor-field">
                          <label>Module Duration</label>

                          <input
                            value={module.duration}
                            onChange={(e) =>
                              updateModule(
                                moduleIndex,
                                "duration",
                                e.target.value,
                              )
                            }
                            placeholder="Example: 2 hours"
                          />
                        </div>
                      </div>

                      <div className="lessons-heading">
                        <h3>Lessons ({module.lessons.length})</h3>
                      </div>

                      {module.lessons.map((lesson, lessonIndex) => (
                        <div className="lesson-editor" key={lessonIndex}>
                          <div className="lesson-editor-top">
                            <span>Lesson {lessonIndex + 1}</span>

                            <button
                              type="button"
                              onClick={() =>
                                removeLesson(moduleIndex, lessonIndex)
                              }
                            >
                              <Trash2 size={15} />
                            </button>
                          </div>

                          <div className="editor-field">
                            <label>Lesson Title *</label>

                            <input
                              value={lesson.title}
                              onChange={(e) =>
                                updateLesson(
                                  moduleIndex,
                                  lessonIndex,
                                  "title",
                                  e.target.value,
                                )
                              }
                              placeholder="Example: Understanding Components"
                            />
                          </div>

                          <div className="editor-field">
                            <label>Lesson Duration</label>

                            <input
                              value={lesson.duration}
                              onChange={(e) =>
                                updateLesson(
                                  moduleIndex,
                                  lessonIndex,
                                  "duration",
                                  e.target.value,
                                )
                              }
                              placeholder="Example: 15 min"
                            />
                          </div>

                          <div className="editor-field">
                            <label>Lesson Description</label>

                            <textarea
                              rows="2"
                              value={lesson.description}
                              onChange={(e) =>
                                updateLesson(
                                  moduleIndex,
                                  lessonIndex,
                                  "description",
                                  e.target.value,
                                )
                              }
                              placeholder="Briefly explain this lesson..."
                            />
                          </div>

                          <div className="editor-field">
                            <label>
                              Video URL
                              <Video size={15} />
                            </label>

                            <input
                              value={lesson.videoUrl}
                              onChange={(e) =>
                                updateLesson(
                                  moduleIndex,
                                  lessonIndex,
                                  "videoUrl",
                                  e.target.value,
                                )
                              }
                              placeholder="YouTube or direct video URL"
                            />
                          </div>

                          <div className="editor-field">
                            <label>Lesson Content</label>

                            <textarea
                              rows="4"
                              value={lesson.content}
                              onChange={(e) =>
                                updateLesson(
                                  moduleIndex,
                                  lessonIndex,
                                  "content",
                                  e.target.value,
                                )
                              }
                              placeholder="Write lesson notes or learning content..."
                            />
                          </div>

                          <label className="editor-checkbox preview-checkbox">
                            <input
                              type="checkbox"
                              checked={lesson.isPreview}
                              onChange={(e) =>
                                updateLesson(
                                  moduleIndex,
                                  lessonIndex,
                                  "isPreview",
                                  e.target.checked,
                                )
                              }
                            />

                            <span>
                              Make this lesson available as a free preview
                            </span>
                          </label>
                        </div>
                      ))}

                      <button
                        type="button"
                        className="add-lesson-button"
                        onClick={() => addLesson(moduleIndex)}
                      >
                        <Plus size={17} />
                        Add Lesson
                      </button>
                    </div>
                  )}
                </div>
              ))}

              <button
                type="button"
                className="add-module-button"
                onClick={addModule}
              >
                <Plus size={18} />
                Add New Module
              </button>
            </section>
          </div>

          {/* RIGHT: COURSE SUMMARY */}

          <aside className="course-editor-sidebar">
            <div className="editor-card course-summary-card">
              <h3>Course Summary</h3>

              <div className="summary-image">
                {form.thumbnail ? (
                  <img
                    src={form.thumbnail}
                    alt="Course"
                    onError={(e) => {
                      e.currentTarget.style.display = "none";
                    }}
                  />
                ) : (
                  <BookOpen size={35} />
                )}
              </div>

              <h4>{form.title || "Your course title"}</h4>

              <p>
                {form.category} · {form.level}
              </p>

              <div className="summary-stat">
                <span>Modules</span>
                <strong>{form.curriculum.length}</strong>
              </div>

              <div className="summary-stat">
                <span>Total Lessons</span>
                <strong>{totalLessons}</strong>
              </div>

              <div className="summary-stat">
                <span>Course Price</span>
                <strong>
                  {Number(form.price) === 0 ? "Free" : `₹${form.price}`}
                </strong>
              </div>

              <div className="summary-stat">
                <span>Visibility</span>
                <strong>
                  {form.status === "published" ? "Published" : "Draft"}
                </strong>
              </div>
            </div>

            <div className="editor-card editor-tips">
              <h3>Publishing Checklist</h3>

              <ul>
                <li>Course title and description</li>
                <li>Instructor information</li>
                <li>Thumbnail image</li>
                <li>Course pricing</li>
                <li>At least one module</li>
                <li>Lessons with meaningful titles</li>
                <li>Video URLs and lesson content</li>
              </ul>
            </div>
          </aside>
        </div>

        <div className="course-bottom-actions">
          <button
            className="save-draft-button"
            onClick={() => saveCourse("draft")}
            disabled={saving}
          >
            <Save size={17} />
            Save Draft
          </button>

          <button
            className="publish-button"
            onClick={() => saveCourse("published")}
            disabled={saving}
          >
            <Send size={17} />
            {saving ? "Saving..." : "Publish Course"}
          </button>
        </div>
      </div>
    );
  }

  // ---------------- COURSE LIST UI ----------------

  return (
    <div className="course-management-page">
      <div className="course-management-header">
        <div>
          <span className="course-eyebrow">ADMINISTRATION</span>

          <h1>Course Management</h1>

          <p>Create, organize and manage your learning content.</p>
        </div>

        <button className="create-course-button" onClick={openCreateForm}>
          <Plus size={19} />
          Create New Course
        </button>
      </div>

      {message.text && (
        <div className={`course-alert ${message.type}`}>{message.text}</div>
      )}

      {/* STATS */}

      <div className="course-stats-grid">
        <div className="course-stat-card">
          <div className="course-stat-icon">
            <BookOpen size={22} />
          </div>

          <div>
            <span>Total Courses</span>
            <h2>{courses.length}</h2>
          </div>
        </div>

        <div className="course-stat-card">
          <div className="course-stat-icon published-icon">
            <GraduationCap size={22} />
          </div>

          <div>
            <span>Published Courses</span>
            <h2>{publishedCount}</h2>
          </div>
        </div>

        <div className="course-stat-card">
          <div className="course-stat-icon draft-icon">
            <Edit size={22} />
          </div>

          <div>
            <span>Draft Courses</span>
            <h2>{draftCount}</h2>
          </div>
        </div>
      </div>

      {/* SEARCH AND FILTER */}

      <div className="course-toolbar">
        <div className="course-search">
          <Search size={19} />

          <input
            placeholder="Search courses, categories or instructors..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="all">All Status</option>
          <option value="published">Published</option>
          <option value="draft">Draft</option>
          <option value="pending">Pending</option>
          <option value="rejected">Rejected</option>
        </select>
      </div>

      {/* COURSE LIST */}

      {loading ? (
        <div className="course-loading">Loading courses...</div>
      ) : filteredCourses.length === 0 ? (
        <div className="empty-course-state">
          <BookOpen size={45} />

          <h3>No courses found</h3>

          <p>Create a new course to start building your catalog.</p>

          <button className="create-course-button" onClick={openCreateForm}>
            <Plus size={18} />
            Create Course
          </button>
        </div>
      ) : (
        <div className="course-table-wrapper">
          <table className="course-table">
            <thead>
              <tr>
                <th>Course</th>
                <th>Instructor</th>
                <th>Category</th>
                <th>Price</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {filteredCourses.map((course) => (
                <tr key={course._id}>
                  <td>
                    <div className="course-table-info">
                      {course.thumbnail ? (
                        <img src={course.thumbnail} alt="" />
                      ) : (
                        <div className="course-table-placeholder">
                          <BookOpen size={21} />
                        </div>
                      )}

                      <div>
                        <strong>{course.title}</strong>

                        <small>
                          {course.level || "Beginner"}
                          {" · "}
                          {course.duration || "Duration not set"}
                        </small>
                      </div>
                    </div>
                  </td>

                  <td>{course.instructor || "—"}</td>

                  <td>{course.category || "—"}</td>

                  <td>
                    {Number(course.price) === 0 ? "Free" : `₹${course.price}`}
                  </td>

                  <td>
                    <span className={`course-status-badge ${course.status}`}>
                      {course.status || "draft"}
                    </span>
                  </td>

                  <td>
                    <div className="course-table-actions">
                      <button
                        title="Edit course"
                        onClick={() => editCourse(course)}
                      >
                        <Edit size={17} />
                      </button>

                      <button
                        title="Delete course"
                        className="delete-course-action"
                        onClick={() => deleteCourse(course._id)}
                      >
                        <Trash2 size={17} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default AdminCourseManagement;
