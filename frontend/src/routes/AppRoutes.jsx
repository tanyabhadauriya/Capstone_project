import { AppChrome } from "../components/AppChrome.jsx";
import { AppFooter } from "../components/AppFooter.jsx";
import { AppModal } from "../components/AppModal.jsx";
import { DiscoveryPage } from "../components/DiscoveryPage.jsx";
import { WorkspacePage } from "../components/WorkspacePage.jsx";

export function AppRoutes({
  page, setPage, listings, mine, requests, messages, stats, adminOverview,
  search, setSearch, category, setCategory, availability, setAvailability,
  location, setLocation, modal, setModal, selected, selectedMapId,
  setSelectedMapId, notice, setNotice, busy, error, setError,
  mobileNav, setMobileNav, token, user, saveSession, signOut, act,
  openListing, createListing, activeRequests, categories, pageTitle, selectPage, request,
}) {
  return (
    <div className="app-shell">
      <AppChrome
        page={page}
        setPage={setPage}
        setModal={setModal}
        user={user}
        messages={messages}
        search={search}
        setSearch={setSearch}
        mobileNav={mobileNav}
        setMobileNav={setMobileNav}
        activeRequests={activeRequests}
        selectPage={selectPage}
      />
      <DiscoveryPage
        page={page}
        categories={categories}
        category={category}
        setCategory={setCategory}
        location={location}
        setLocation={setLocation}
        availability={availability}
        setAvailability={setAvailability}
        search={search}
        setSearch={setSearch}
        error={error}
        setError={setError}
        listings={listings}
        openListing={openListing}
        selectPage={selectPage}
      />
      <WorkspacePage
        page={page}
        pageTitle={pageTitle}
        user={user}
        stats={stats}
        adminOverview={adminOverview}
        listings={listings}
        mine={mine}
        requests={requests}
        messages={messages}
        selectedMapId={selectedMapId}
        setSelectedMapId={setSelectedMapId}
        openListing={openListing}
        selectPage={selectPage}
        setModal={setModal}
        setPage={setPage}
        setNotice={setNotice}
        error={error}
        setError={setError}
        busy={busy}
        token={token}
        act={act}
        request={request}
        createListing={createListing}
        signOut={signOut}
      />
      <AppFooter
        notice={notice}
        setNotice={setNotice}
        setPage={setPage}
        page={page}
      />
      <AppModal
        modal={modal}
        setModal={setModal}
        error={error}
        setError={setError}
        user={user}
        selected={selected}
        setPage={setPage}
        setNotice={setNotice}
        signOut={signOut}
        busy={busy}
        token={token}
        request={request}
        createListing={createListing}
        act={act}
        saveSession={saveSession}
      />
    </div>
  );
}
