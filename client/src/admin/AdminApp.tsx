import React from 'react';
import { Route, Routes } from 'react-router-dom';
import AdminLayout, { Protected } from './AdminLayout';
import Dashboard from './Dashboard';
import Login from './Login';
import Media from './Media';
import Messages from './Messages';
import ResourceManager from './ResourceManager';
import SingletonForm from './SingletonForm';
import { METRIC_FIELDS, PROFILE_FIELDS, SETTINGS_FIELDS } from './resources';

export default function AdminApp() {
  return (
    <Routes>
      <Route path="login" element={<Login />} />
      <Route element={<Protected />}>
        <Route element={<AdminLayout />}>
          <Route index element={<Dashboard />} />
          <Route
            path="profile"
            element={
              <SingletonForm
                name="profile"
                title="Profile & biography"
                description="Identity, hero copy, biography and images shown across the public site."
                fields={PROFILE_FIELDS}
              />
            }
          />
          <Route
            path="metrics"
            element={
              <SingletonForm
                name="metrics"
                title="Academic metrics"
                description="Publication counts, citations and profile links. Enter verified values only."
                fields={METRIC_FIELDS}
              />
            }
          />
          <Route
            path="settings"
            element={
              <SingletonForm
                name="settings"
                mode="settings"
                title="Settings & SEO"
                description="Site titles, meta descriptions, sharing image and the medical disclaimer."
                fields={SETTINGS_FIELDS}
              />
            }
          />
          <Route path="messages" element={<Messages />} />
          <Route path="media" element={<Media />} />
          <Route path=":resource" element={<ResourceManager />} />
        </Route>
      </Route>
    </Routes>
  );
}
