export type FieldType = 'text' | 'textarea' | 'number' | 'bool' | 'select' | 'image' | 'date';

export type Field = {
  name: string;
  label: string;
  type?: FieldType;
  options?: Array<{ value: string; label: string }>;
  dynamic?: 'categories';
  full?: boolean;
  rows?: number;
  help?: string;
  placeholder?: string;
};

export type ResourceConfig = {
  key: string;
  title: string;
  description: string;
  labelKey: string;
  columns: Array<{ name: string; label: string }>;
  fields: Field[];
  canCreate?: boolean;
};

const kindOptions = [
  { value: 'neuroscience', label: 'Neuroscience' },
  { value: 'medicine', label: 'Medicine' },
  { value: 'business', label: 'Business & Coaching' },
];

const statusOptions = [
  { value: 'draft', label: 'Draft' },
  { value: 'published', label: 'Published' },
];

export const RESOURCES: Record<string, ResourceConfig> = {
  articles: {
    key: 'articles',
    title: 'Articles',
    description: 'Neuroscience, medicine and business articles. Each language is edited independently.',
    labelKey: 'title_en',
    columns: [
      { name: 'title_en', label: 'Title (EN)' },
      { name: 'kind', label: 'Section' },
      { name: 'status', label: 'Status' },
      { name: 'featured', label: 'Featured' },
    ],
    fields: [
      { name: 'title_en', label: 'Title (EN)', full: true },
      { name: 'title_fa', label: 'Title (FA)', full: true },
      { name: 'slug', label: 'Slug', help: 'Generated from the English title when empty.' },
      { name: 'kind', label: 'Section', type: 'select', options: kindOptions },
      { name: 'category_id', label: 'Category', type: 'select', dynamic: 'categories' },
      { name: 'reading_minutes', label: 'Reading minutes', type: 'number' },
      { name: 'subtitle_en', label: 'Subtitle (EN)', full: true },
      { name: 'subtitle_fa', label: 'Subtitle (FA)', full: true },
      { name: 'excerpt_en', label: 'Excerpt (EN)', type: 'textarea', rows: 3, full: true },
      { name: 'excerpt_fa', label: 'Excerpt (FA)', type: 'textarea', rows: 3, full: true },
      { name: 'content_en', label: 'Content (EN, Markdown)', type: 'textarea', rows: 14, full: true },
      { name: 'content_fa', label: 'Content (FA, Markdown)', type: 'textarea', rows: 14, full: true },
      { name: 'cover_url', label: 'Cover image', type: 'image', full: true },
      { name: 'author_en', label: 'Author (EN)' },
      { name: 'author_fa', label: 'Author (FA)' },
      { name: 'tags', label: 'Tags (comma separated)', full: true },
      { name: 'status', label: 'Status', type: 'select', options: statusOptions },
      { name: 'published_at', label: 'Publish date', type: 'date' },
      { name: 'featured', label: 'Featured on homepage', type: 'bool' },
    ],
  },

  publications: {
    key: 'publications',
    title: 'Publications',
    description: 'Bibliographic records. Enter only verified identifiers and citation counts.',
    labelKey: 'title',
    columns: [
      { name: 'title', label: 'Title' },
      { name: 'journal', label: 'Journal' },
      { name: 'year', label: 'Year' },
      { name: 'sample', label: 'Sample' },
    ],
    fields: [
      { name: 'title', label: 'Title', full: true },
      { name: 'authors', label: 'Authors', full: true },
      { name: 'author_position', label: 'Author position' },
      { name: 'journal', label: 'Journal' },
      { name: 'year', label: 'Year', type: 'number' },
      { name: 'volume', label: 'Volume' },
      { name: 'issue', label: 'Issue' },
      { name: 'pages', label: 'Pages' },
      { name: 'doi', label: 'DOI' },
      { name: 'pmid', label: 'PMID' },
      { name: 'citations', label: 'Citation count', type: 'number' },
      {
        name: 'pub_type',
        label: 'Type',
        type: 'select',
        options: [
          'Original Research',
          'Review Article',
          'Systematic Review',
          'Meta-analysis',
          'Case Report',
          'Conference Paper',
          'Editorial',
          'Book Chapter',
        ].map((value) => ({ value, label: value })),
      },
      {
        name: 'pub_status',
        label: 'Status',
        type: 'select',
        options: ['Published', 'In Press', 'Under Review', 'Preprint'].map((value) => ({ value, label: value })),
      },
      { name: 'journal_url', label: 'Journal URL', full: true },
      { name: 'pubmed_url', label: 'PubMed URL', full: true },
      { name: 'fulltext_url', label: 'Full text URL', full: true },
      { name: 'pdf_url', label: 'PDF URL', full: true },
      { name: 'cover_url', label: 'Cover image', type: 'image', full: true },
      { name: 'abstract', label: 'Abstract', type: 'textarea', rows: 5, full: true },
      { name: 'keywords', label: 'Keywords (comma separated)', full: true },
      { name: 'featured', label: 'Featured', type: 'bool' },
      { name: 'sample', label: 'Sample record (visible badge)', type: 'bool' },
    ],
  },

  'research-projects': {
    key: 'research-projects',
    title: 'Research projects',
    description: 'Projects, questions, objectives and methodology.',
    labelKey: 'title_en',
    columns: [
      { name: 'title_en', label: 'Title (EN)' },
      { name: 'status', label: 'Status' },
      { name: 'area_en', label: 'Area' },
      { name: 'sample', label: 'Sample' },
    ],
    fields: [
      { name: 'title_en', label: 'Title (EN)', full: true },
      { name: 'title_fa', label: 'Title (FA)', full: true },
      { name: 'slug', label: 'Slug' },
      {
        name: 'status',
        label: 'Status',
        type: 'select',
        options: ['In Progress', 'Completed', 'Published', 'Under Review'].map((value) => ({ value, label: value })),
      },
      { name: 'area_en', label: 'Research area (EN)' },
      { name: 'area_fa', label: 'Research area (FA)' },
      { name: 'summary_en', label: 'Summary (EN)', type: 'textarea', rows: 3, full: true },
      { name: 'summary_fa', label: 'Summary (FA)', type: 'textarea', rows: 3, full: true },
      { name: 'description_en', label: 'Description (EN)', type: 'textarea', rows: 6, full: true },
      { name: 'description_fa', label: 'Description (FA)', type: 'textarea', rows: 6, full: true },
      { name: 'question_en', label: 'Research question (EN)', type: 'textarea', rows: 3, full: true },
      { name: 'question_fa', label: 'Research question (FA)', type: 'textarea', rows: 3, full: true },
      { name: 'objectives_en', label: 'Objectives (EN)', type: 'textarea', rows: 3, full: true },
      { name: 'objectives_fa', label: 'Objectives (FA)', type: 'textarea', rows: 3, full: true },
      { name: 'methodology_en', label: 'Methodology (EN)', type: 'textarea', rows: 3, full: true },
      { name: 'methodology_fa', label: 'Methodology (FA)', type: 'textarea', rows: 3, full: true },
      { name: 'collaborators', label: 'Collaborators', full: true },
      { name: 'links', label: 'Links (comma separated)', full: true },
      { name: 'image_url', label: 'Image', type: 'image', full: true },
      { name: 'sort_order', label: 'Sort order', type: 'number' },
      { name: 'sample', label: 'Sample record', type: 'bool' },
    ],
  },

  'cv-entries': {
    key: 'cv-entries',
    title: 'CV & experience',
    description: 'Education, training, research, teaching, coaching, awards and memberships.',
    labelKey: 'title_en',
    columns: [
      { name: 'kind', label: 'Type' },
      { name: 'title_en', label: 'Title (EN)' },
      { name: 'org_en', label: 'Organisation' },
      { name: 'period', label: 'Period' },
    ],
    fields: [
      {
        name: 'kind',
        label: 'Section',
        type: 'select',
        options: [
          ['education', 'Education'],
          ['training', 'Medical training'],
          ['research', 'Research experience'],
          ['clinical', 'Clinical experience'],
          ['teaching', 'Teaching experience'],
          ['coaching', 'Coaching experience'],
          ['certification', 'Certification'],
          ['award', 'Award'],
          ['conference', 'Conference / workshop'],
          ['membership', 'Professional membership'],
        ].map(([value, label]) => ({ value, label })),
      },
      { name: 'title_en', label: 'Title (EN)', full: true },
      { name: 'title_fa', label: 'Title (FA)', full: true },
      { name: 'org_en', label: 'Organisation (EN)' },
      { name: 'org_fa', label: 'Organisation (FA)' },
      { name: 'location_en', label: 'Location (EN)' },
      { name: 'location_fa', label: 'Location (FA)' },
      { name: 'period', label: 'Period', placeholder: '2018 – 2024' },
      { name: 'sort_order', label: 'Sort order', type: 'number' },
      { name: 'description_en', label: 'Description (EN)', type: 'textarea', rows: 3, full: true },
      { name: 'description_fa', label: 'Description (FA)', type: 'textarea', rows: 3, full: true },
    ],
  },

  skills: {
    key: 'skills',
    title: 'Skills',
    description: 'Grouped competencies shown on the homepage and CV.',
    labelKey: 'name_en',
    columns: [
      { name: 'group_name', label: 'Group' },
      { name: 'name_en', label: 'Name (EN)' },
      { name: 'name_fa', label: 'Name (FA)' },
      { name: 'sort_order', label: 'Order' },
    ],
    fields: [
      {
        name: 'group_name',
        label: 'Group',
        type: 'select',
        options: [
          ['medical', 'Medical & Scientific'],
          ['research', 'Research'],
          ['technical', 'Technical'],
          ['business', 'Business & Education'],
        ].map(([value, label]) => ({ value, label })),
      },
      { name: 'name_en', label: 'Name (EN)' },
      { name: 'name_fa', label: 'Name (FA)' },
      { name: 'sort_order', label: 'Sort order', type: 'number' },
    ],
  },

  services: {
    key: 'services',
    title: 'Services',
    description: 'Coaching and educational programmes.',
    labelKey: 'title_en',
    columns: [
      { name: 'title_en', label: 'Title (EN)' },
      { name: 'status', label: 'Status' },
      { name: 'sort_order', label: 'Order' },
    ],
    fields: [
      { name: 'title_en', label: 'Title (EN)', full: true },
      { name: 'title_fa', label: 'Title (FA)', full: true },
      { name: 'slug', label: 'Slug' },
      { name: 'status', label: 'Status', type: 'select', options: statusOptions },
      { name: 'description_en', label: 'Description (EN)', type: 'textarea', rows: 3, full: true },
      { name: 'description_fa', label: 'Description (FA)', type: 'textarea', rows: 3, full: true },
      { name: 'audience_en', label: 'Audience (EN)', type: 'textarea', rows: 2, full: true },
      { name: 'audience_fa', label: 'Audience (FA)', type: 'textarea', rows: 2, full: true },
      { name: 'benefits_en', label: 'Benefits (EN, one per line)', type: 'textarea', rows: 4, full: true },
      { name: 'benefits_fa', label: 'Benefits (FA, one per line)', type: 'textarea', rows: 4, full: true },
      { name: 'details_en', label: 'Details (EN)', type: 'textarea', rows: 4, full: true },
      { name: 'details_fa', label: 'Details (FA)', type: 'textarea', rows: 4, full: true },
      { name: 'image_url', label: 'Image', type: 'image', full: true },
      { name: 'sort_order', label: 'Sort order', type: 'number' },
    ],
  },

  categories: {
    key: 'categories',
    title: 'Categories',
    description: 'Knowledge-hub categories for each section.',
    labelKey: 'name_en',
    columns: [
      { name: 'kind', label: 'Section' },
      { name: 'name_en', label: 'Name (EN)' },
      { name: 'slug', label: 'Slug' },
      { name: 'sort_order', label: 'Order' },
    ],
    fields: [
      { name: 'kind', label: 'Section', type: 'select', options: kindOptions },
      { name: 'name_en', label: 'Name (EN)' },
      { name: 'name_fa', label: 'Name (FA)' },
      { name: 'slug', label: 'Slug' },
      { name: 'description_en', label: 'Description (EN)', type: 'textarea', rows: 2, full: true },
      { name: 'description_fa', label: 'Description (FA)', type: 'textarea', rows: 2, full: true },
      { name: 'image_url', label: 'Image', type: 'image', full: true },
      { name: 'sort_order', label: 'Sort order', type: 'number' },
    ],
  },

  'research-areas': {
    key: 'research-areas',
    title: 'Research interests',
    description: 'Highlighted research areas shown on the homepage and CV.',
    labelKey: 'title_en',
    columns: [
      { name: 'title_en', label: 'Title (EN)' },
      { name: 'icon', label: 'Icon' },
      { name: 'sort_order', label: 'Order' },
    ],
    fields: [
      { name: 'title_en', label: 'Title (EN)' },
      { name: 'title_fa', label: 'Title (FA)' },
      {
        name: 'icon',
        label: 'Icon',
        type: 'select',
        options: ['brain', 'scan', 'stethoscope', 'graduation', 'book', 'chart', 'microscope', 'network', 'activity'].map((value) => ({ value, label: value })),
      },
      { name: 'sort_order', label: 'Sort order', type: 'number' },
      { name: 'description_en', label: 'Description (EN)', type: 'textarea', rows: 2, full: true },
      { name: 'description_fa', label: 'Description (FA)', type: 'textarea', rows: 2, full: true },
    ],
  },

  'social-links': {
    key: 'social-links',
    title: 'Social & academic links',
    description: 'Profile links used in the footer and contact page.',
    labelKey: 'label',
    columns: [
      { name: 'platform', label: 'Platform' },
      { name: 'label', label: 'Label' },
      { name: 'url', label: 'URL' },
      { name: 'sort_order', label: 'Order' },
    ],
    fields: [
      {
        name: 'platform',
        label: 'Platform',
        type: 'select',
        options: ['linkedin', 'google_scholar', 'orcid', 'pubmed', 'researchgate', 'github', 'email', 'website'].map((value) => ({ value, label: value })),
      },
      { name: 'label', label: 'Label' },
      { name: 'url', label: 'URL', full: true },
      { name: 'sort_order', label: 'Sort order', type: 'number' },
    ],
  },
};

export const PROFILE_FIELDS: Field[] = [
  { name: 'full_name_en', label: 'Full name (EN)' },
  { name: 'full_name_fa', label: 'Full name (FA)' },
  { name: 'role_line_en', label: 'Professional title (EN)', full: true },
  { name: 'role_line_fa', label: 'Professional title (FA)', full: true },
  { name: 'hero_label_en', label: 'Hero label (EN)', full: true },
  { name: 'hero_label_fa', label: 'Hero label (FA)', full: true },
  { name: 'hero_headline_en', label: 'Hero headline (EN) — wrap accent words in *asterisks*', type: 'textarea', rows: 3, full: true },
  { name: 'hero_headline_fa', label: 'Hero headline (FA) — wrap accent words in *asterisks*', type: 'textarea', rows: 3, full: true },
  { name: 'hero_subtitle_en', label: 'Hero subtitle (EN)', type: 'textarea', rows: 2, full: true },
  { name: 'hero_subtitle_fa', label: 'Hero subtitle (FA)', type: 'textarea', rows: 2, full: true },
  { name: 'bio_short_en', label: 'Short biography (EN)', type: 'textarea', rows: 3, full: true },
  { name: 'bio_short_fa', label: 'Short biography (FA)', type: 'textarea', rows: 3, full: true },
  { name: 'bio_long_en', label: 'Long biography (EN)', type: 'textarea', rows: 8, full: true },
  { name: 'bio_long_fa', label: 'Long biography (FA)', type: 'textarea', rows: 8, full: true },
  { name: 'philosophy_en', label: 'Research philosophy (EN)', type: 'textarea', rows: 3, full: true },
  { name: 'philosophy_fa', label: 'Research philosophy (FA)', type: 'textarea', rows: 3, full: true },
  { name: 'credentials_en', label: 'Credentials (EN, one per line)', type: 'textarea', rows: 4, full: true },
  { name: 'credentials_fa', label: 'Credentials (FA, one per line)', type: 'textarea', rows: 4, full: true },
  { name: 'email', label: 'Contact email' },
  { name: 'location_en', label: 'Location / availability (EN)' },
  { name: 'location_fa', label: 'Location / availability (FA)' },
  { name: 'portrait_url', label: 'Portrait image', type: 'image', full: true },
  { name: 'secondary_image_url', label: 'Hero image', type: 'image', full: true },
  { name: 'cv_url_en', label: 'CV PDF URL (EN)', full: true, help: 'Leave empty to use the generated print view.' },
  { name: 'cv_url_fa', label: 'CV PDF URL (FA)', full: true },
];

export const METRIC_FIELDS: Field[] = [
  { name: 'total_publications', label: 'Total publications', type: 'number' },
  { name: 'total_citations', label: 'Total citations', type: 'number' },
  { name: 'h_index', label: 'h-index', type: 'number' },
  { name: 'i10_index', label: 'i10-index', type: 'number' },
  { name: 'google_scholar_url', label: 'Google Scholar profile URL', full: true },
  { name: 'orcid_url', label: 'ORCID URL', full: true },
  { name: 'pubmed_url', label: 'PubMed profile URL', full: true },
  { name: 'researchgate_url', label: 'ResearchGate URL', full: true },
  { name: 'metrics_note_en', label: 'Metrics note (EN)', type: 'textarea', rows: 2, full: true },
  { name: 'metrics_note_fa', label: 'Metrics note (FA)', type: 'textarea', rows: 2, full: true },
];

export const SETTINGS_FIELDS: Field[] = [
  { name: 'site_title_en', label: 'Site title (EN)', full: true },
  { name: 'site_title_fa', label: 'Site title (FA)', full: true },
  { name: 'site_description_en', label: 'Meta description (EN)', type: 'textarea', rows: 2, full: true },
  { name: 'site_description_fa', label: 'Meta description (FA)', type: 'textarea', rows: 2, full: true },
  { name: 'keywords_en', label: 'Keywords (EN)', full: true },
  { name: 'keywords_fa', label: 'Keywords (FA)', full: true },
  { name: 'og_image', label: 'Social sharing image', type: 'image', full: true },
  { name: 'default_language', label: 'Default language', type: 'select', options: [{ value: 'en', label: 'English' }, { value: 'fa', label: 'Persian' }] },
  { name: 'disclaimer_en', label: 'Medical disclaimer (EN)', type: 'textarea', rows: 3, full: true },
  { name: 'disclaimer_fa', label: 'Medical disclaimer (FA)', type: 'textarea', rows: 3, full: true },
  { name: 'footer_note_en', label: 'Footer note (EN)', type: 'textarea', rows: 2, full: true },
  { name: 'footer_note_fa', label: 'Footer note (FA)', type: 'textarea', rows: 2, full: true },
];

export const NAV_ITEMS = [
  { to: '/admin', label: 'Overview', icon: 'layout' },
  { to: '/admin/profile', label: 'Profile & biography', icon: 'user' },
  { to: '/admin/articles', label: 'Articles', icon: 'file' },
  { to: '/admin/publications', label: 'Publications', icon: 'book' },
  { to: '/admin/metrics', label: 'Academic metrics', icon: 'chart' },
  { to: '/admin/research-projects', label: 'Research projects', icon: 'flask' },
  { to: '/admin/cv-entries', label: 'CV & experience', icon: 'award' },
  { to: '/admin/skills', label: 'Skills', icon: 'sparkles' },
  { to: '/admin/services', label: 'Services', icon: 'briefcase' },
  { to: '/admin/categories', label: 'Categories', icon: 'layers' },
  { to: '/admin/research-areas', label: 'Research interests', icon: 'target' },
  { to: '/admin/social-links', label: 'Social links', icon: 'link' },
  { to: '/admin/media', label: 'Media library', icon: 'image' },
  { to: '/admin/messages', label: 'Contact inquiries', icon: 'mail' },
  { to: '/admin/settings', label: 'Settings & SEO', icon: 'settings' },
];
