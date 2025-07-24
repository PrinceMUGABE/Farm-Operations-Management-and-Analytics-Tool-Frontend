/* eslint-disable no-unused-vars */
import React, { useState } from "react";
import { Cloud, BarChart2, Droplet, Calendar, AlertTriangle } from "lucide-react";

const FarmingServices = () => {
  const [currentPage, setCurrentPage] = useState(1);
  const servicesPerPage = 5;

  const servicesData = [
    {
      name: "Weather Prediction",
      icon: <div className="rounded-full bg-green-700 p-6 w-24 h-24 flex items-center justify-center">
        <Cloud color="white" size={36} />
      </div>,
      ctaText: "View Forecasts",
      link: "#",
    },
    {
      name: "Crop Yield Analytics",
      icon: <div className="rounded-full bg-green-700 p-6 w-24 h-24 flex items-center justify-center">
        <BarChart2 color="white" size={36} />
      </div>,
      ctaText: "View Predictions",
      link: "#",
    },
    {
      name: "Resource Allocation",
      icon: <div className="rounded-full bg-green-700 p-6 w-24 h-24 flex items-center justify-center">
        <Droplet color="white" size={36} />
      </div>,
      ctaText: "Manage Resources",
      link: "#",
    },
    {
      name: "Farm Planning",
      icon: <div className="rounded-full bg-green-700 p-6 w-24 h-24 flex items-center justify-center">
        <Calendar color="white" size={36} />
      </div>,
      ctaText: "View Planner",
      link: "#",
    },
    {
      name: "Risk Management",
      icon: <div className="rounded-full bg-green-700 p-6 w-24 h-24 flex items-center justify-center">
        <AlertTriangle color="white" size={36} />
      </div>,
      ctaText: "View Alerts",
      link: "#",
    },
  ];

  const indexOfLastService = currentPage * servicesPerPage;
  const indexOfFirstService = indexOfLastService - servicesPerPage;
  const currentServices = servicesData.slice(indexOfFirstService, indexOfLastService);

  return (
    <section id="services">
      <div className="bg-green-900 text-white py-12">
        <div className="container mx-auto px-4">
          <div className="pb-8 text-center">
            <h1 className="text-3xl font-semibold mb-2">
              Our Farming Services
            </h1>
            <p className="text-gray-300">
              Comprehensive solutions to optimize your agricultural operations
            </p>
          </div>

          <div className="flex flex-wrap justify-center gap-4">
            {currentServices.map((service) => (
              <div
                key={service.name}
                className="flex flex-col items-center w-40 text-center"
              >
                <div className="mb-4 flex justify-center">
                  {service.icon}
                </div>
                <h3 className="text-lg font-medium mb-1">{service.name}</h3>
                <a 
                  href={service.link} 
                  className="text-sm text-gray-300 hover:text-white"
                >
                  {service.ctaText}
                </a>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default FarmingServices;