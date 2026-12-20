import { useMemo, useState } from 'react';
import { FilterChipGroup, SearchBar } from '../components/molecules';
import { SearchCourseList } from '../components/organisms';
import { AppLayoutTemplate } from '../components/templates';
import { MOCK_COURSE_CATALOG } from '../data/mockElitagData';
import './SearchCoursePage.css';

const CATEGORY_OPTIONS = [
  { value: 'semua', label: 'Semua' },
  { value: 'Wajib', label: 'Wajib' },
  { value: 'Pilihan', label: 'Pilihan' },
];

export function SearchCoursePage({
  initialQuery = '',
  enrolledCourseIds = [],
  logoSrc = '',
  onNavigate,
  onSelectCourse,
}) {
  const [query, setQuery] = useState(initialQuery);
  const [selectedCategory, setSelectedCategory] = useState('semua');
  const [viewState, setViewState] = useState('normal'); // 'normal' | 'loading' | 'empty' | 'error'

  const filteredCourses = useMemo(() => {
    const keyword = query.trim().toLowerCase();

    return MOCK_COURSE_CATALOG.filter((course) => {
      const matchesCategory =
        selectedCategory === 'semua' || course.category === selectedCategory;

      if (!matchesCategory) return false;
      if (!keyword) return true;

      return (
        course.title.toLowerCase().includes(keyword) ||
        course.code.toLowerCase().includes(keyword) ||
        course.lecturer.toLowerCase().includes(keyword)
      );
    });
  }, [query, selectedCategory]);

  function handleQueryChange(nextValue) {
    setQuery(nextValue);
    if (viewState !== 'normal') {
      setViewState('normal');
    }
  }

  function handleCategoryChange(nextCategory) {
    setSelectedCategory(nextCategory);
    if (viewState !== 'normal') {
      setViewState('normal');
    }
  }

  function handleResetSearch() {
    setQuery('');
    setSelectedCategory('semua');
    setViewState('normal');
  }

  function handleRetry() {
    setViewState('loading');
    window.setTimeout(() => {
      setViewState('normal');
    }, 700);
  }


  const effectiveStatus =
    viewState === 'normal' && filteredCourses.length === 0
      ? 'empty'
      : viewState;

  return (
    <AppLayoutTemplate
      activeNav="cari"
      onNavigate={onNavigate}
      logoSrc={logoSrc}
    >
      <div className="page-search">
        <header className="page-search__header">
          <h1 className="page-search__title">Cari Mata Kuliah</h1>

          <div className="page-search__controls">
            <div className="page-search__bar">
              <SearchBar
                id="catalog-search-input"
                value={query}
                placeholder="Ketik kode atau nama mata kuliah..."
                ariaLabel="Ketik kode atau nama mata kuliah"
                onChange={handleQueryChange}
                onSubmit={() => setViewState('normal')}
              />
            </div>

            <FilterChipGroup
              label="Filter jenis mata kuliah"
              options={CATEGORY_OPTIONS}
              selectedValue={selectedCategory}
              onChange={handleCategoryChange}
            />
          </div>

          {effectiveStatus === 'normal' && (
            <p className="page-search__count" role="status">
              Menampilkan {filteredCourses.length} mata kuliah
            </p>
          )}
        </header>

        <SearchCourseList
          status={effectiveStatus}
          courses={filteredCourses}
          enrolledIds={enrolledCourseIds}
          hasActiveFilter={Boolean(query.trim()) || selectedCategory !== 'semua'}
          onSelectCourse={onSelectCourse}
          onResetSearch={handleResetSearch}
          onRetry={handleRetry}
        />

      </div>
    </AppLayoutTemplate>
  );
}
