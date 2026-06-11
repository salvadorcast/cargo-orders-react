

import {
    LayoutGrid,
    MapPin,
    Phone,
    User,
    ExternalLink,
    Mail,
} from 'lucide-react';
import { FaGithub } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';


import '../styles/about.css';

const profile = {
    name: 'Eduardo Ramirez',
    role: 'Desarrollador Mobile',
    portfolio: 'https://salvadorcast.github.io/portafolio-ed/',
    phone: '+52 55 4961 1009',
    email: 'eduardocastro1997@gmail.com',
    address: 'AMPL STA MARTHA ACATITLA, CP 09510, IZTAPALAPA, CDMX',
};

export function AboutPage() {
    const navigate = useNavigate();

    return (
        <main className="app-shell">
            <section className="mobile-frame">
                <header className="page-header">
                    <button
                        className="icon-button"
                        type="button"
                        onClick={() => navigate('/')}
                        aria-label="Regresar"
                    >

                        <span>
                           
                            
                        </span>
                        <LayoutGrid size={28} /> 
                       
                        
                    </button> 
                    <h1>About Project</h1>

                    <span className="header-space" />
                </header>

                <section className="about-card">
                    <div className="about-avatar">
                        <User size={46} />
                    </div>

                    <h2>{profile.name}</h2>
                    <p>{profile.role}</p>

                    <div className="about-divider" />

                

                    <a
                        className="about-link"
                        href={profile.portfolio}
                        target="_blank"
                        rel="noreferrer"
                    >
                        <span>
                            <FaGithub size={22} />
                            Portafolio
                        </span>

                        <ExternalLink size={18} />
                    </a>

                    <a className="about-link" href={`tel:${profile.phone}`}>
                        <span>
                            <Phone size={22} />
                            {profile.phone}
                        </span>
                    </a>

                    <a className="about-link" href={`mailto:${profile.email}`}>
                        <span>
                            <Mail size={22} />
                            {profile.email}
                        </span>
                    </a>

                    <div className="about-link static">
                        <span>
                            <MapPin size={22} />
                            {profile.address}
                        </span>
                    </div>
                </section>

                <section className="about-note">
                    <h3>Cargo Orders App</h3>
                    <p>
                        Aplicación desarrollada en React para consumir una API REST,
                        mostrar órdenes de carga, consultar detalles.
                    </p>
                </section>
            </section>
        </main>
    );
}