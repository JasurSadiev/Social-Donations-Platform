import React, { useState, useEffect } from "react";
import "./App.css";
import {
	BrowserRouter,
	Routes,
	Route,
	Link,
	useParams,
	useNavigate,
} from "react-router-dom";
import axios from "axios";
import { Button } from "./components/ui/button";
import {
	Card,
	CardContent,
	CardDescription,
	CardFooter,
	CardHeader,
	CardTitle,
} from "./components/ui/card";
import { Badge } from "./components/ui/badge";
import { Progress } from "./components/ui/progress";
import { Input } from "./components/ui/input";
import { Textarea } from "./components/ui/textarea";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
	DialogTrigger,
} from "./components/ui/dialog";
import { Label } from "./components/ui/label";
import {
	Heart,
	Calendar,
	Target,
	Phone,
	CreditCard,
	Plus,
	Edit,
	Trash2,
	LogOut,
} from "lucide-react";
import { Toaster } from "./components/ui/sonner";
import { toast } from "sonner";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

// Home Page Component
const Home = () => {
	const [projects, setProjects] = useState([]);
	const [loading, setLoading] = useState(true);

	useEffect(() => {
		fetchProjects();
	}, []);

	const fetchProjects = async () => {
		try {
			const response = await axios.get(`${API}/projects`);
			setProjects(response.data);
		} catch (error) {
			console.error("Error fetching projects:", error);
			toast.error("Failed to load projects");
		} finally {
			setLoading(false);
		}
	};

	const calculateProgress = (current, target) => {
		return Math.min((current / target) * 100, 100);
	};

	const formatAmount = (amount) => {
		return new Intl.NumberFormat("en-US", {
			style: "currency",
			currency: "USD",
		}).format(amount);
	};

	if (loading) {
		return (
			<div className='min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center'>
				<div className='animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600'></div>
			</div>
		);
	}

	return (
		<div className='min-h-screen bg-gradient-to-br from-slate-50 to-slate-100'>
			{/* Hero Section */}
			<div className='relative overflow-hidden bg-white shadow-sm'>
				<div className='absolute inset-0 bg-gradient-to-r from-emerald-50 to-teal-50 opacity-70'></div>
				<div className='relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16'>
					<div className='text-center'>
						<h1 className='text-4xl md:text-6xl font-bold text-slate-900 mb-6'>
							Support Your
							<span className='text-emerald-600 block'>Community</span>
						</h1>
						<p className='text-xl text-slate-600 mb-8 max-w-2xl mx-auto leading-relaxed'>
							Discover meaningful projects in your community that need your
							support. From infrastructure improvements to helping neighbors in
							need.
						</p>
						<div className='flex justify-center'>
							<img
								src='https://images.unsplash.com/photo-1591718913854-66196fb4d096?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NDQ2NDJ8MHwxfHNlYXJjaHwzfHxjb21tdW5pdHklMjBkb25hdGlvbnxlbnwwfHx8fDE3NTY4MTQxOTJ8MA&ixlib=rb-4.1.0&q=85'
								alt='Community Support'
								className='w-64 h-48 object-cover rounded-2xl shadow-lg'
							/>
						</div>
					</div>
				</div>
			</div>

			{/* Projects Section */}
			<div className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16'>
				<div className='text-center mb-12'>
					<h2 className='text-3xl font-bold text-slate-900 mb-4'>
						Active Projects
					</h2>
					<p className='text-lg text-slate-600'>
						Help make a difference in your community
					</p>
				</div>

				{projects.length === 0 ? (
					<div className='text-center py-16'>
						<div className='w-48 h-48 mx-auto mb-8 rounded-full bg-gradient-to-br from-slate-100 to-slate-200 flex items-center justify-center'>
							<Heart className='w-24 h-24 text-slate-400' />
						</div>
						<h3 className='text-2xl font-semibold text-slate-900 mb-4'>
							No Projects Yet
						</h3>
						<p className='text-slate-600 max-w-md mx-auto'>
							Check back soon for community projects that need your support.
						</p>
					</div>
				) : (
					<div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8'>
						{projects.map((project) => (
							<Card
								key={project.id}
								className='group hover:shadow-xl transition-all duration-300 border-0 shadow-md bg-white'
							>
								<div className='relative overflow-hidden rounded-t-lg'>
									<img
										src={project.image_url}
										alt={project.title}
										className='w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300'
									/>
									<div className='absolute top-4 right-4'>
										<Badge
											variant='secondary'
											className='bg-white/90 text-slate-700'
										>
											{project.status}
										</Badge>
									</div>
								</div>

								<CardHeader className='pb-4'>
									<CardTitle className='text-xl font-bold text-slate-900 line-clamp-2'>
										{project.title}
									</CardTitle>
									<CardDescription className='text-slate-600 line-clamp-3'>
										{project.description}
									</CardDescription>
								</CardHeader>

								<CardContent className='pb-4'>
									<div className='space-y-4'>
										<div>
											<div className='flex justify-between text-sm text-slate-600 mb-2'>
												<span>
													Raised: {formatAmount(project.current_amount)}
												</span>
												<span>Goal: {formatAmount(project.target_amount)}</span>
											</div>
											<Progress
												value={calculateProgress(
													project.current_amount,
													project.target_amount
												)}
												className='h-2'
											/>
										</div>

										<div className='flex items-center text-sm text-slate-600'>
											<Calendar className='w-4 h-4 mr-2' />
											Deadline:{" "}
											{new Date(project.deadline).toLocaleDateString()}
										</div>
									</div>
								</CardContent>

								<CardFooter>
									<Link to={`/project/${project.id}`} className='w-full'>
										<Button className='w-full bg-emerald-600 hover:bg-emerald-700 text-white'>
											Learn More
										</Button>
									</Link>
								</CardFooter>
							</Card>
						))}
					</div>
				)}
			</div>
		</div>
	);
};

// Project Detail Page Component
const ProjectDetail = () => {
	const { id } = useParams();
	const [project, setProject] = useState(null);
	const [loading, setLoading] = useState(true);

	useEffect(() => {
		fetchProject();
	}, [id]);

	const fetchProject = async () => {
		try {
			const response = await axios.get(`${API}/projects/${id}`);
			setProject(response.data);
		} catch (error) {
			console.error("Error fetching project:", error);
			toast.error("Failed to load project details");
		} finally {
			setLoading(false);
		}
	};

	const calculateProgress = (current, target) => {
		return Math.min((current / target) * 100, 100);
	};

	const formatAmount = (amount) => {
		return new Intl.NumberFormat("en-US", {
			style: "currency",
			currency: "USD",
		}).format(amount);
	};

	if (loading) {
		return (
			<div className='min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center'>
				<div className='animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600'></div>
			</div>
		);
	}

	if (!project) {
		return (
			<div className='min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center'>
				<div className='text-center'>
					<h2 className='text-2xl font-bold text-slate-900 mb-4'>
						Project Not Found
					</h2>
					<Link to='/'>
						<Button>Back to Home</Button>
					</Link>
				</div>
			</div>
		);
	}

	return (
		<div className='min-h-screen bg-gradient-to-br from-slate-50 to-slate-100'>
			{/* Navigation */}
			<div className='bg-white shadow-sm'>
				<div className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4'>
					<Link
						to='/'
						className='text-emerald-600 hover:text-emerald-700 font-medium'
					>
						← Back to Projects
					</Link>
				</div>
			</div>

			<div className='max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8'>
				<div className='bg-white rounded-2xl shadow-lg overflow-hidden'>
					{/* Project Image */}
					<div className='relative h-64 md:h-80'>
						<img
							src={project.image_url}
							alt={project.title}
							className='w-full h-full object-cover'
						/>
						<div className='absolute inset-0 bg-gradient-to-t from-black/50 to-transparent'></div>
						<div className='absolute bottom-6 left-6 right-6'>
							<h1 className='text-3xl md:text-4xl font-bold text-white mb-2'>
								{project.title}
							</h1>
							<Badge variant='secondary' className='bg-white/90 text-slate-700'>
								{project.status}
							</Badge>
						</div>
					</div>

					<div className='p-8'>
						{/* Progress Section */}
						<div className='mb-8'>
							<div className='flex justify-between items-center mb-4'>
								<div>
									<p className='text-2xl font-bold text-slate-900'>
										{formatAmount(project.current_amount)}
									</p>
									<p className='text-slate-600'>
										raised of {formatAmount(project.target_amount)} goal
									</p>
								</div>
								<div className='text-right'>
									<p className='text-2xl font-bold text-emerald-600'>
										{Math.round(
											calculateProgress(
												project.current_amount,
												project.target_amount
											)
										)}
										%
									</p>
									<p className='text-slate-600'>funded</p>
								</div>
							</div>
							<Progress
								value={calculateProgress(
									project.current_amount,
									project.target_amount
								)}
								className='h-3'
							/>
						</div>

						{/* Project Details */}
						<div className='grid grid-cols-1 md:grid-cols-2 gap-8 mb-8'>
							<div>
								<h3 className='text-xl font-semibold text-slate-900 mb-4'>
									Project Description
								</h3>
								<p className='text-slate-700 leading-relaxed whitespace-pre-line'>
									{project.description}
								</p>
							</div>

							<div className='space-y-6'>
								<div>
									<h3 className='text-xl font-semibold text-slate-900 mb-4'>
										Project Details
									</h3>
									<div className='space-y-3'>
										<div className='flex items-center text-slate-700'>
											<Calendar className='w-5 h-5 mr-3 text-emerald-600' />
											<span>
												Deadline:{" "}
												{new Date(project.deadline).toLocaleDateString()}
											</span>
										</div>
										<div className='flex items-center text-slate-700'>
											<Target className='w-5 h-5 mr-3 text-emerald-600' />
											<span>Goal: {formatAmount(project.target_amount)}</span>
										</div>
									</div>
								</div>

								<div>
									<h3 className='text-xl font-semibold text-slate-900 mb-4'>
										Contact Information
									</h3>
									<div className='bg-slate-50 rounded-lg p-4'>
										<div className='flex items-center text-slate-700 mb-2'>
											<Phone className='w-5 h-5 mr-3 text-emerald-600' />
											<span>Contact</span>
										</div>
										<p className='text-slate-600 ml-8 whitespace-pre-line'>
											{project.contact_info}
										</p>
									</div>
								</div>

								<div>
									<h3 className='text-xl font-semibold text-slate-900 mb-4'>
										Payment Details
									</h3>
									<div className='bg-emerald-50 rounded-lg p-4'>
										<div className='flex items-center text-emerald-800 mb-3'>
											<CreditCard className='w-5 h-5 mr-3' />
											<span className='font-medium'>How to Donate</span>
										</div>
										<div className='ml-8 space-y-2'>
											{project.payment_details.qr_code && (
												<p className='text-emerald-700'>
													<strong>QR Code:</strong>{" "}
													{project.payment_details.qr_code}
												</p>
											)}
											{project.payment_details.phone && (
												<p className='text-emerald-700'>
													<strong>Phone:</strong>{" "}
													{project.payment_details.phone}
												</p>
											)}
											{project.payment_details.additional_info && (
												<p className='text-emerald-700 whitespace-pre-line'>
													{project.payment_details.additional_info}
												</p>
											)}
										</div>
									</div>
								</div>
							</div>
						</div>
					</div>
				</div>
			</div>
		</div>
	);
};

// Admin Login Component
const AdminLogin = () => {
	const [credentials, setCredentials] = useState({
		username: "",
		password: "",
	});
	const [loading, setLoading] = useState(false);
	const navigate = useNavigate();

	const handleLogin = async (e) => {
		e.preventDefault();
		setLoading(true);

		try {
			const response = await axios.post(`${API}/admin/login`, credentials);
			localStorage.setItem("adminToken", response.data.access_token);
			toast.success("Login successful!");
			navigate("/admin");
		} catch (error) {
			console.error("Login error:", error);
			toast.error("Invalid credentials");
		} finally {
			setLoading(false);
		}
	};

	return (
		<div className='min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center'>
			<Card className='w-full max-w-md'>
				<CardHeader>
					<CardTitle className='text-2xl text-center'>Admin Login</CardTitle>
					<CardDescription className='text-center'>
						Access the admin dashboard
					</CardDescription>
				</CardHeader>
				<form onSubmit={handleLogin}>
					<CardContent className='space-y-4'>
						<div>
							<Label htmlFor='username'>Username</Label>
							<Input
								id='username'
								type='text'
								value={credentials.username}
								onChange={(e) =>
									setCredentials({ ...credentials, username: e.target.value })
								}
								required
							/>
						</div>
						<div>
							<Label htmlFor='password'>Password</Label>
							<Input
								id='password'
								type='password'
								value={credentials.password}
								onChange={(e) =>
									setCredentials({ ...credentials, password: e.target.value })
								}
								required
							/>
						</div>
					</CardContent>
					<CardFooter>
						<Button type='submit' className='w-full' disabled={loading}>
							{loading ? "Logging in..." : "Login"}
						</Button>
					</CardFooter>
				</form>
			</Card>
		</div>
	);
};

// Admin Dashboard Component
const AdminDashboard = () => {
	const [projects, setProjects] = useState([]);
	const [loading, setLoading] = useState(true);
	const [showCreateDialog, setShowCreateDialog] = useState(false);
	const [editingProject, setEditingProject] = useState(null);
	const navigate = useNavigate();

	const [newProject, setNewProject] = useState({
		title: "",
		description: "",
		target_amount: "",
		current_amount: "",
		image_url: "",
		deadline: "",
		contact_info: "",
		payment_details: {
			qr_code: "",
			phone: "",
			additional_info: "",
		},
	});

	useEffect(() => {
		const token = localStorage.getItem("adminToken");
		if (!token) {
			navigate("/admin/login");
			return;
		}
		fetchAdminProjects();
	}, [navigate]);

	const fetchAdminProjects = async () => {
		try {
			const token = localStorage.getItem("adminToken");
			const response = await axios.get(`${API}/admin/projects`, {
				headers: { Authorization: `Bearer ${token}` },
			});
			setProjects(response.data);
		} catch (error) {
			console.error("Error fetching admin projects:", error);
			if (error.response?.status === 401) {
				localStorage.removeItem("adminToken");
				navigate("/admin/login");
			}
			toast.error("Failed to load projects");
		} finally {
			setLoading(false);
		}
	};

	const handleLogout = () => {
		localStorage.removeItem("adminToken");
		navigate("/admin/login");
	};

	const handleCreateProject = async (e) => {
		e.preventDefault();
		try {
			const token = localStorage.getItem("adminToken");
			const projectData = {
				...newProject,
				target_amount: parseFloat(newProject.target_amount),
			};

			await axios.post(`${API}/admin/projects`, projectData, {
				headers: { Authorization: `Bearer ${token}` },
			});

			toast.success("Project created successfully!");
			setShowCreateDialog(false);
			setNewProject({
				title: "",
				description: "",
				target_amount: "",
				image_url: "",
				deadline: "",
				contact_info: "",
				payment_details: { qr_code: "", phone: "", additional_info: "" },
			});
			fetchAdminProjects();
		} catch (error) {
			console.error("Error creating project:", error);
			toast.error("Failed to create project");
		}
	};

	const handleDeleteProject = async (projectId) => {
		if (!window.confirm("Are you sure you want to delete this project?"))
			return;

		try {
			const token = localStorage.getItem("adminToken");
			await axios.delete(`${API}/admin/projects/${projectId}`, {
				headers: { Authorization: `Bearer ${token}` },
			});
			toast.success("Project deleted successfully!");
			fetchAdminProjects();
		} catch (error) {
			console.error("Error deleting project:", error);
			toast.error("Failed to delete project");
		}
	};

	const handleEditProject = (project) => {
		setEditingProject(project);
		setNewProject({
			title: project.title,
			description: project.description,
			target_amount: project.target_amount.toString(),
			current_amount: project.current_amount.toString(),
			image_url: project.image_url,
			deadline: project.deadline,
			contact_info: project.contact_info,
			payment_details: {
				qr_code: project.payment_details.qr_code || "",
				phone: project.payment_details.phone || "",
				additional_info: project.payment_details.additional_info || "",
			},
		});
	};

	const handleUpdateProject = async (e) => {
		e.preventDefault();
		try {
			const token = localStorage.getItem("adminToken");
			const projectData = {
				...newProject,
				target_amount: parseFloat(newProject.target_amount),
				current_amount: parseFloat(newProject.current_amount || 0),
			};

			await axios.put(
				`${API}/admin/projects/${editingProject.id}`,
				projectData,
				{
					headers: { Authorization: `Bearer ${token}` },
				}
			);

			toast.success("Project updated successfully!");
			setEditingProject(null);
			setNewProject({
				title: "",
				description: "",
				target_amount: "",
				image_url: "",
				deadline: "",
				contact_info: "",
				payment_details: { qr_code: "", phone: "", additional_info: "" },
			});
			fetchAdminProjects();
		} catch (error) {
			console.error("Error updating project:", error);
			toast.error("Failed to update project");
		}
	};

	const handleCancelEdit = () => {
		setEditingProject(null);
		setNewProject({
			title: "",
			description: "",
			target_amount: "",
			image_url: "",
			deadline: "",
			contact_info: "",
			payment_details: { qr_code: "", phone: "", additional_info: "" },
		});
	};

	if (loading) {
		return (
			<div className='min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center'>
				<div className='animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600'></div>
			</div>
		);
	}

	return (
		<div className='min-h-screen bg-gradient-to-br from-slate-50 to-slate-100'>
			{/* Header */}
			<div className='bg-white shadow-sm'>
				<div className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center'>
					<h1 className='text-2xl font-bold text-slate-900'>Admin Dashboard</h1>
					<div className='flex items-center space-x-4'>
						<Link to='/'>
							<Button variant='ghost'>View Site</Button>
						</Link>
						<Button onClick={handleLogout} variant='ghost'>
							<LogOut className='w-4 h-4 mr-2' />
							Logout
						</Button>
					</div>
				</div>
			</div>

			<div className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8'>
				{/* Create Project Button */}
				<div className='mb-8'>
					<Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
						<DialogTrigger asChild>
							<Button className='bg-emerald-600 hover:bg-emerald-700'>
								<Plus className='w-4 h-4 mr-2' />
								Create New Project
							</Button>
						</DialogTrigger>
						<DialogContent className='max-w-2xl max-h-[90vh] overflow-y-auto'>
							<DialogHeader>
								<DialogTitle>Create New Project</DialogTitle>
								<DialogDescription>
									Fill in the details for the new community project.
								</DialogDescription>
							</DialogHeader>
							<form onSubmit={handleCreateProject} className='space-y-4'>
								<div>
									<Label htmlFor='title'>Project Title</Label>
									<Input
										id='title'
										value={newProject.title}
										onChange={(e) =>
											setNewProject({ ...newProject, title: e.target.value })
										}
										required
									/>
								</div>
								<div>
									<Label htmlFor='description'>Description</Label>
									<Textarea
										id='description'
										value={newProject.description}
										onChange={(e) =>
											setNewProject({
												...newProject,
												description: e.target.value,
											})
										}
										rows={4}
										required
									/>
								</div>
								<div className='grid grid-cols-2 gap-4'>
									<div>
										<Label htmlFor='target_amount'>Target Amount ($)</Label>
										<Input
											id='target_amount'
											type='number'
											step='0.01'
											value={newProject.target_amount}
											onChange={(e) =>
												setNewProject({
													...newProject,
													target_amount: e.target.value,
												})
											}
											required
										/>
									</div>
									<div>
										<Label htmlFor='deadline'>Deadline</Label>
										<Input
											id='deadline'
											type='date'
											value={newProject.deadline}
											onChange={(e) =>
												setNewProject({
													...newProject,
													deadline: e.target.value,
												})
											}
											required
										/>
									</div>
								</div>
								<div>
									<Label htmlFor='image_url'>Image URL</Label>
									<Input
										id='image_url'
										type='url'
										value={newProject.image_url}
										onChange={(e) =>
											setNewProject({
												...newProject,
												image_url: e.target.value,
											})
										}
										required
									/>
								</div>
								<div>
									<Label htmlFor='contact_info'>Contact Information</Label>
									<Textarea
										id='contact_info'
										value={newProject.contact_info}
										onChange={(e) =>
											setNewProject({
												...newProject,
												contact_info: e.target.value,
											})
										}
										rows={3}
										required
									/>
								</div>
								<div className='space-y-3'>
									<Label>Payment Details</Label>
									<Input
										placeholder='QR Code Data'
										value={newProject.payment_details.qr_code}
										onChange={(e) =>
											setNewProject({
												...newProject,
												payment_details: {
													...newProject.payment_details,
													qr_code: e.target.value,
												},
											})
										}
									/>
									<Input
										placeholder='Phone Number'
										value={newProject.payment_details.phone}
										onChange={(e) =>
											setNewProject({
												...newProject,
												payment_details: {
													...newProject.payment_details,
													phone: e.target.value,
												},
											})
										}
									/>
									<Textarea
										placeholder='Additional Payment Information'
										value={newProject.payment_details.additional_info}
										onChange={(e) =>
											setNewProject({
												...newProject,
												payment_details: {
													...newProject.payment_details,
													additional_info: e.target.value,
												},
											})
										}
										rows={2}
									/>
								</div>
								<DialogFooter>
									<Button
										type='submit'
										className='bg-emerald-600 hover:bg-emerald-700'
									>
										Create Project
									</Button>
								</DialogFooter>
							</form>
						</DialogContent>
					</Dialog>
				</div>

				{/* Edit Project Dialog */}
				<Dialog open={!!editingProject} onOpenChange={() => handleCancelEdit()}>
					<DialogContent className='max-w-2xl max-h-[90vh] overflow-y-auto'>
						<DialogHeader>
							<DialogTitle>Edit Project</DialogTitle>
							<DialogDescription>
								Update the details for this community project.
							</DialogDescription>
						</DialogHeader>
						<form onSubmit={handleUpdateProject} className='space-y-4'>
							<div>
								<Label htmlFor='edit-title'>Project Title</Label>
								<Input
									id='edit-title'
									value={newProject.title}
									onChange={(e) =>
										setNewProject({ ...newProject, title: e.target.value })
									}
									required
								/>
							</div>
							<div>
								<Label htmlFor='edit-description'>Description</Label>
								<Textarea
									id='edit-description'
									value={newProject.description}
									onChange={(e) =>
										setNewProject({
											...newProject,
											description: e.target.value,
										})
									}
									rows={4}
									required
								/>
							</div>
							<div className='grid grid-cols-3 gap-4'>
								<div>
									<Label htmlFor='edit-target-amount'>Target Amount ($)</Label>
									<Input
										id='edit-target-amount'
										type='number'
										step='0.01'
										value={newProject.target_amount}
										onChange={(e) =>
											setNewProject({
												...newProject,
												target_amount: e.target.value,
											})
										}
										required
									/>
								</div>
								<div>
									<Label htmlFor='edit-current-amount'>
										Current Amount ($)
									</Label>
									<Input
										id='edit-current-amount'
										type='number'
										step='0.01'
										value={newProject.current_amount || 0}
										onChange={(e) =>
											setNewProject({
												...newProject,
												current_amount: e.target.value,
											})
										}
									/>
								</div>
								<div>
									<Label htmlFor='edit-deadline'>Deadline</Label>
									<Input
										id='edit-deadline'
										type='date'
										value={newProject.deadline}
										onChange={(e) =>
											setNewProject({ ...newProject, deadline: e.target.value })
										}
										required
									/>
								</div>
							</div>
							<div>
								<Label htmlFor='edit-image-url'>Image URL</Label>
								<Input
									id='edit-image-url'
									type='url'
									value={newProject.image_url}
									onChange={(e) =>
										setNewProject({ ...newProject, image_url: e.target.value })
									}
									required
								/>
							</div>
							<div>
								<Label htmlFor='edit-contact-info'>Contact Information</Label>
								<Textarea
									id='edit-contact-info'
									value={newProject.contact_info}
									onChange={(e) =>
										setNewProject({
											...newProject,
											contact_info: e.target.value,
										})
									}
									rows={3}
									required
								/>
							</div>
							<div className='space-y-3'>
								<Label>Payment Details</Label>
								<Input
									placeholder='QR Code Data'
									value={newProject.payment_details.qr_code}
									onChange={(e) =>
										setNewProject({
											...newProject,
											payment_details: {
												...newProject.payment_details,
												qr_code: e.target.value,
											},
										})
									}
								/>
								<Input
									placeholder='Phone Number'
									value={newProject.payment_details.phone}
									onChange={(e) =>
										setNewProject({
											...newProject,
											payment_details: {
												...newProject.payment_details,
												phone: e.target.value,
											},
										})
									}
								/>
								<Textarea
									placeholder='Additional Payment Information'
									value={newProject.payment_details.additional_info}
									onChange={(e) =>
										setNewProject({
											...newProject,
											payment_details: {
												...newProject.payment_details,
												additional_info: e.target.value,
											},
										})
									}
									rows={2}
								/>
							</div>
							<DialogFooter className='flex space-x-2'>
								<Button
									type='button'
									variant='outline'
									onClick={handleCancelEdit}
								>
									Cancel
								</Button>
								<Button
									type='submit'
									className='bg-emerald-600 hover:bg-emerald-700'
								>
									Update Project
								</Button>
							</DialogFooter>
						</form>
					</DialogContent>
				</Dialog>

				{/* Projects Grid */}
				<div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6'>
					{projects.map((project) => (
						<Card
							key={project.id}
							className='group hover:shadow-lg transition-shadow'
						>
							<div className='relative overflow-hidden rounded-t-lg'>
								<img
									src={project.image_url}
									alt={project.title}
									className='w-full h-48 object-cover'
								/>
								<Badge
									variant={
										project.status === "active" ? "default" : "secondary"
									}
									className='absolute top-2 right-2'
								>
									{project.status}
								</Badge>
							</div>

							<CardHeader>
								<CardTitle className='text-lg line-clamp-2'>
									{project.title}
								</CardTitle>
								<CardDescription className='line-clamp-3'>
									{project.description}
								</CardDescription>
							</CardHeader>

							<CardContent>
								<div className='text-sm text-slate-600 space-y-1'>
									<p>Target: ${project.target_amount}</p>
									<p>Raised: ${project.current_amount}</p>
									<p>
										Deadline: {new Date(project.deadline).toLocaleDateString()}
									</p>
								</div>
							</CardContent>

							<CardFooter className='flex justify-between'>
								<Button
									variant='ghost'
									size='sm'
									onClick={() => handleEditProject(project)}
								>
									<Edit className='w-4 h-4 mr-1' />
									Edit
								</Button>
								<Button
									variant='ghost'
									size='sm'
									onClick={() => handleDeleteProject(project.id)}
									className='text-red-600 hover:text-red-700'
								>
									<Trash2 className='w-4 h-4 mr-1' />
									Delete
								</Button>
							</CardFooter>
						</Card>
					))}
				</div>

				{projects.length === 0 && (
					<div className='text-center py-16'>
						<h3 className='text-xl font-semibold text-slate-900 mb-4'>
							No Projects
						</h3>
						<p className='text-slate-600'>
							Create your first project to get started.
						</p>
					</div>
				)}
			</div>
		</div>
	);
};

// Main App Component
function App() {
	return (
		<div className='App'>
			<BrowserRouter>
				<Routes>
					<Route path='/' element={<Home />} />
					<Route path='/project/:id' element={<ProjectDetail />} />
					<Route path='/admin/login' element={<AdminLogin />} />
					<Route path='/admin' element={<AdminDashboard />} />
				</Routes>
			</BrowserRouter>
			<Toaster position='top-right' />
		</div>
	);
}

export default App;
