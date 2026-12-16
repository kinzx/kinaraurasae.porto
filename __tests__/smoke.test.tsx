import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import Home from '../app/page';
import AboutPage from '../app/about/page';
import ContactPage from '../app/contact/page';
import ProjectsPage from '../app/projects/page';
import { Navbar } from '../components/Navbar';

describe('Smoke Test & Portfolio Rendering', () => {
  it('should verify the test environment is working', () => {
    const element = document.createElement('div');
    element.textContent = 'Portfolio';
    document.body.appendChild(element);

    expect(element).toBeInTheDocument();
    expect(element.textContent).toBe('Portfolio');
  });

  it('renders Swiss Editorial home page with curatorial hero, gallery strip, and selected works', () => {
    render(<Home />);

    expect(screen.getByAltText('Kinar Aurasae Logo-r')).toBeInTheDocument();
    expect(screen.getByText(/yogyakarta — available for collab/i)).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 1, name: /^kinar$/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: /selected works/i })).toBeInTheDocument();
    expect(screen.getAllByText(/sigma/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/cipher/i).length).toBeGreaterThan(0);
    expect(screen.getByText(/on rotation — youtube music/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /next track/i })).toBeInTheDocument();
  });

  it('switches dynamic hero title when clicking a gallery frame and opens directory overlay', () => {
    render(<Home />);

    const sigmaButtons = screen.getAllByRole('button', { name: /select project sigma/i });
    fireEvent.click(sigmaButtons[0]);
    expect(screen.getByRole('heading', { level: 1, name: /^sigma$/i })).toBeInTheDocument();

    const menuButton = screen.getByRole('button', { name: /open dropleft menu/i });
    fireEvent.click(menuButton);
    expect(screen.getByRole('navigation', { name: /dropleft navigation/i })).toBeInTheDocument();
    expect(screen.getAllByRole('link', { name: /^project$/i }).length).toBeGreaterThan(0);
  });

  it('renders search trigger and opens search command palette modal', () => {
    render(
      <>
        <Navbar />
        <Home />
      </>,
    );

    const searchButton = screen.getByRole('button', { name: /search portfolio/i });
    expect(searchButton).toBeInTheDocument();

    fireEvent.click(searchButton);

    const searchInput = screen.getByPlaceholderText(/search projects, writings, pages/i);
    expect(searchInput).toBeInTheDocument();

    fireEvent.change(searchInput, { target: { value: 'unitrade' } });
    expect(screen.getAllByText(/unitrade/i).length).toBeGreaterThan(0);
  });

  it('renders dedicated /about page with About-r sections and Loading-About-r overlay', () => {
    render(<AboutPage />);

    expect(screen.getByRole('status', { name: /loading about page/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 1, name: /about kinar aurasae/i })).toBeInTheDocument();
    expect(screen.getByText(/perkenalkan nama saya kinar aurasae/i)).toBeInTheDocument();
    expect(screen.getByText(/design , designing in code/i)).toBeInTheDocument();
    expect(screen.getByText(/pt\.esoda/i)).toBeInTheDocument();
    expect(screen.getAllByText(/rumah inggris/i).length).toBeGreaterThan(0);
    expect(screen.getByAltText('FigCraft')).toBeInTheDocument();
    expect(screen.getByAltText('Affinity')).toBeInTheDocument();
    expect(screen.getByAltText('Visual Studio Code')).toBeInTheDocument();
    expect(
      screen.getByText(/poster competition tedx challenge tedxuii 3\.0/i),
    ).toBeInTheDocument();
    expect(screen.getByText(/nilai : 75 \(good\)/i)).toBeInTheDocument();
  });

  it('renders dedicated /contact page with Contact-r sections, Loading-Contact-r overlay, and Name/Email inputs', () => {
    render(<ContactPage />);

    expect(screen.getByRole('status', { name: /loading contact page/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 1, name: /contact me\./i })).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/your name/i)).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/you@example\.com/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /send/i })).toBeInTheDocument();

    const dropleftBtn = screen.getByRole('button', { name: /open dropleft menu/i });
    fireEvent.click(dropleftBtn);

    const [aboutLink] = screen.getAllByRole('link', { name: /^about$/i });
    const projekLink = screen.getByRole('link', { name: /^project$/i });
    const contactLink = screen.getByRole('link', { name: /^contact$/i });
    expect(aboutLink).toBeInTheDocument();
    expect(projekLink).toBeInTheDocument();
    expect(contactLink).toBeInTheDocument();

    fireEvent.mouseEnter(projekLink);
    expect(projekLink.className).toContain('bg-[#F7F7EF]');
    expect(projekLink.className).toContain('text-black');
  });

  it('renders dedicated /projects page and opens Detail-Project-r when clicking project image', async () => {
    const ui = await ProjectsPage();
    render(ui);

    expect(screen.getByRole('status', { name: /loading projects page/i })).toBeInTheDocument();
    const openDetailBtn = screen.getByRole('button', { name: /open detail for don't blink\./i });
    fireEvent.click(openDetailBtn);

    expect(screen.getByRole('dialog', { name: /don't blink\. details/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /back/i })).toBeInTheDocument();
  });
});
